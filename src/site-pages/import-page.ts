import "server-only";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { strFromU8, unzipSync } from "fflate";
import sharp from "sharp";
import { Prisma } from "@/generated/prisma/client";
import { elementorAnchors } from "@/importers/starbucks/elementor";
import { ImportError } from "@/importers/starbucks/homepage";
import { convertPage, slugFromSidecar, type SeoSidecar } from "@/importers/starbucks/page";
import { db } from "@/lib/db";
import { saveUpload } from "@/lib/storage";
import { UPLOAD_SEGMENT } from "@/lib/upload-path";
import { pageDraftSchema, slugProblem, type PageDraft } from "./draft";

// Imports one Starbucks Menu USA page export (article + SEO sidecar + Elementor anchors + photos) as a DRAFT page.
// Sources: an uploaded *-Package.zip, or a folder on the server named by IMPORT_DIR (local development).

export type PageSource = {
  name: string; // e.g. "Starbucks-Coffee-Menu"
  article: string;
  seo: SeoSidecar;
  elementor: unknown;
  plannedUrl?: string; // from page-queue.json: the URL the articles link to
  readAsset: (rel: string) => Promise<Uint8Array | null>;
};

// page-queue.json lists every page with its planned URL ("url") and its article file; articles link to those URLs.
export function plannedUrlFor(queue: unknown, articleFile: string): string | undefined {
  const pages = (queue as { pages?: { url?: unknown; article?: unknown }[] } | null)?.pages;
  const hit = Array.isArray(pages) ? pages.find((p) => p.article === articleFile) : undefined;
  return typeof hit?.url === "string" && /^\/[a-z0-9/-]{1,200}$/.test(hit.url) ? hit.url : undefined;
}

export type ImportResult = { id: string; title: string; slug: string; cards: number; images: number; replaced: boolean };

const MAX_ZIP = 60 * 1024 * 1024;
const MAX_ENTRIES = 3000;
const MAX_UNPACKED = 300 * 1024 * 1024;
const ASSET = /^assets\/[A-Za-z0-9_-]{1,60}\/[^/\\]{1,150}\.(jpe?g|png|webp)$/i;
const SKIP = new Set(["Starbucks-Homepage"]); // the homepage has its own importer and design

const json = (text: string | undefined, fallback: unknown) => {
  if (!text) return fallback;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return fallback;
  }
};

export function sourceFromZip(zip: Uint8Array): PageSource {
  if (zip.byteLength > MAX_ZIP) throw new ImportError("Page packages must be 60 MB or smaller");
  let entries = 0;
  let unpacked = 0;
  let names: string[] = [];
  try {
    unzipSync(zip, {
      filter: (f) => {
        entries += 1;
        unpacked += f.originalSize;
        names.push(f.name);
        return false;
      },
    });
  } catch {
    throw new ImportError("This file is not a zip package");
  }
  if (entries > MAX_ENTRIES || unpacked > MAX_UNPACKED) throw new ImportError("The package is too large");
  names = names.filter((n) => !n.includes(".."));
  const article = names.find((n) => /^Starbucks-[A-Za-z0-9-]+-Article\.md$/.test(n));
  if (!article) throw new ImportError("No Starbucks-…-Article.md at the top of the package");
  const name = article.replace(/-Article\.md$/, "");
  const want = new Set([article, `${name}-SEO.json`, `${name}-Elementor.json`, "page-queue.json"]);
  const text = unzipSync(zip, { filter: (f) => want.has(f.name) });
  const read = (n: string) => (text[n] ? strFromU8(text[n]!) : undefined);
  return {
    name,
    article: read(article)!,
    seo: json(read(`${name}-SEO.json`), {}) as SeoSidecar,
    elementor: json(read(`${name}-Elementor.json`), null),
    plannedUrl: plannedUrlFor(json(read("page-queue.json"), null), article),
    readAsset: async (rel) => {
      if (!ASSET.test(rel)) return null;
      const files = unzipSync(zip, { filter: (f) => f.name === rel });
      return files[rel] ?? null;
    },
  };
}

// IMPORT_DIR: a folder of exports (development only; never set it on a shared host unless you mean to).
export const importDir = () => (process.env.IMPORT_DIR ? path.resolve(process.env.IMPORT_DIR) : null);

export async function listFolderPages(): Promise<{ name: string; slug: string; title: string }[]> {
  const dir = importDir();
  if (!dir) return [];
  const files = (await readdir(dir)).filter((f) => /^Starbucks-[A-Za-z0-9-]+-Article\.md$/.test(f));
  const queue = json(await readFile(path.join(dir, "page-queue.json"), "utf8").catch(() => undefined), null);
  const out = [];
  for (const f of files.sort()) {
    const name = f.replace(/-Article\.md$/, "");
    if (SKIP.has(name)) continue;
    const md = await readFile(path.join(dir, f), "utf8");
    const title = /^# (.+)$/m.exec(md)?.[1]?.trim() ?? name;
    const seo = json(await readFile(path.join(dir, `${name}-SEO.json`), "utf8").catch(() => undefined), {}) as SeoSidecar;
    const slug = (plannedUrlFor(queue, f) ?? seo.canonical_intent_owner ?? "").replace(/^\/+|\/+$/g, "");
    out.push({ name, slug, title });
  }
  return out;
}

export async function sourceFromFolder(name: string): Promise<PageSource> {
  const dir = importDir();
  if (!dir) throw new ImportError("IMPORT_DIR is not set on the server");
  if (!/^Starbucks-[A-Za-z0-9-]+$/.test(name) || SKIP.has(name)) throw new ImportError("Unknown page");
  const file = (n: string) => path.join(dir, n);
  const read = (n: string) => readFile(file(n), "utf8").catch(() => undefined);
  const article = await read(`${name}-Article.md`);
  if (!article) throw new ImportError(`${name}-Article.md not found`);
  return {
    name,
    article,
    seo: json(await read(`${name}-SEO.json`), {}) as SeoSidecar,
    elementor: json(await read(`${name}-Elementor.json`), null),
    plannedUrl: plannedUrlFor(json(await read("page-queue.json"), null), `${name}-Article.md`),
    readAsset: async (rel) => {
      if (!ASSET.test(rel)) return null;
      const target = path.resolve(dir, rel);
      if (!target.startsWith(dir + path.sep)) return null;
      try {
        if (!(await stat(target)).isFile()) return null;
        return new Uint8Array(await readFile(target));
      } catch {
        return null;
      }
    },
  };
}

// "assets/coffee/Latte_Hot.JPG" → "starbucks/coffee/latte-hot.webp" (a valid upload path).
function uploadPathFor(rel: string): string {
  const [, folder, file] = rel.split("/") as [string, string, string];
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "x";
  const p = `starbucks/${clean(folder)}/${clean(file.replace(/\.[^.]+$/, ""))}.webp`;
  if (!p.split("/").every((s) => UPLOAD_SEGMENT.test(s))) throw new ImportError(`Can't store image ${rel}`);
  return p;
}

export async function importPage(source: PageSource, userId: string): Promise<ImportResult> {
  void userId; // pages have no author; kept for the audit log later
  const anchors = source.elementor ? elementorAnchors(source.elementor) : new Map<string, string>();
  const converted = convertPage(source.article, source.seo, (src) => {
    if (!ASSET.test(src)) throw new ImportError(`Image outside assets/: ${src}`);
    return `/uploads/${uploadPathFor(src)}`;
  }, anchors);

  // Photos: re-encoded (WebP, at most 900 px wide); each card gets the image's real size.
  const sizes = new Map<string, { width: number; height: number }>();
  for (const src of new Set(converted.imagePaths)) {
    const bytes = await source.readAsset(src);
    if (!bytes) throw new ImportError(`Image missing from the package: ${src}`);
    let out: { data: Buffer; info: { width: number; height: number } };
    try {
      out = await sharp(bytes).rotate().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    } catch {
      throw new ImportError(`Not a readable image: ${src}`);
    }
    const url = await saveUpload(uploadPathFor(src), out.data);
    sizes.set(url, { width: out.info.width, height: out.info.height });
  }
  for (const block of converted.blocks) {
    if (block.type !== "productGrid") continue;
    for (const item of block.items) if (item.image) Object.assign(item.image, sizes.get(item.image.src));
  }

  // The planned URL (what other articles link to) wins over the SEO sidecar's canonical owner.
  const slug = source.plannedUrl ? slugFromSidecar({ canonical_intent_owner: source.plannedUrl }, converted.title) : converted.slug;
  const draft = pageDraftSchema.safeParse({ title: converted.title, slug, blocks: converted.blocks, seo: converted.seo });
  if (!draft.success) {
    const i = draft.error.issues[0];
    throw new ImportError(`Invalid page content at ${i?.path.join(".")}: ${i?.message}`);
  }
  const problem = slugProblem(draft.data.slug);
  if (problem) throw new ImportError(problem);
  const d: PageDraft = draft.data;
  const asJson = (v: unknown) => v as Prisma.InputJsonValue;

  // Same page imported before: matched by URL, or by title when its URL changed (publishing then moves it).
  const existing =
    (await db.page.findUnique({ where: { slug: d.slug }, select: { id: true } })) ??
    (await db.page.findFirst({ where: { title: d.title }, select: { id: true } }));
  const page = existing
    ? await db.page.update({ where: { id: existing.id }, data: { draft: asJson(d) }, select: { id: true } })
    : await db.page.create({
        data: { title: d.title, slug: d.slug, blocks: asJson(d.blocks), seo: asJson(d.seo), status: "DRAFT", draft: asJson(d) },
        select: { id: true },
      });
  return { id: page.id, title: d.title, slug: d.slug, cards: converted.cards, images: sizes.size, replaced: !!existing };
}
