// Imports the Starbucks Menu USA homepage (Elementor content, Stitch design) into this CMS.
// Usage: npm run import:starbucks -- "C:\Users\Muham\starbucksmenuusa.com"
// Reads the source folder only. Writes uploads/starbucks/*, the "home" page, theme, site settings and menus.
import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { blockIcons } from "../../src/blocks/icons";
import { pageBlocksSchema, pageSeoSchema } from "../../src/blocks/schema";
import type { Prisma } from "../../src/generated/prisma/client";
import { createPrismaClient } from "../../src/lib/db-client";
import { buildHomepage } from "../../src/importers/starbucks/homepage";
import { siteIcons } from "../../src/site-parts/icons";
import { menuItemsSchema } from "../../src/site-parts/menus";
import { siteSchema } from "../../src/site-parts/schema";
import { themeSchema } from "../../src/theme/schema";

const UPLOADS = path.resolve(process.env.UPLOAD_DIR || "uploads");
const IMAGE_DIR = "starbucks";

function fail(message: string): never {
  console.error(`Import failed: ${message}`);
  process.exit(1);
}

function issues(label: string, error: { issues: { path: PropertyKey[]; message: string }[] }): never {
  fail(`${label}: ${error.issues.slice(0, 5).map((i) => `${i.path.map(String).join(".")}: ${i.message}`).join("; ")}`);
}

async function main() {
  const source = process.argv[2];
  if (!source) fail("pass the starbucksmenuusa.com folder, e.g. npm run import:starbucks -- \"C:\\Users\\Muham\\starbucksmenuusa.com\"");
  const file = (name: string) => path.join(source, name);
  for (const name of ["Starbucks-Homepage-Article.md", "Starbucks-Homepage-SEO.json"]) {
    if (!existsSync(file(name))) fail(`${name} not found in ${source}`);
  }
  // Photos: assets/homepage/<name>.jpg → /uploads/starbucks/<name>.jpg (whole subject kept; only resized).
  const urlFor = (src: string) => `/uploads/${IMAGE_DIR}/${path.basename(src).toLowerCase()}`;
  const result = buildHomepage(readFileSync(file("Starbucks-Homepage-Article.md"), "utf8"), JSON.parse(readFileSync(file("Starbucks-Homepage-SEO.json"), "utf8")), urlFor);

  // Photos first, so each card knows its image size (no layout shift while loading).
  await mkdir(path.join(UPLOADS, IMAGE_DIR), { recursive: true });
  const images = [...new Set(result.imagePaths)];
  const sizes = new Map<string, { width: number; height: number }>();
  for (const src of images) {
    const from = path.resolve(source, src);
    if (!from.startsWith(path.resolve(source) + path.sep) || !existsSync(from)) fail(`image ${src} not found`);
    const { data, info } = await sharp(readFileSync(from)).rotate().resize({ width: 900, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    await writeFile(path.join(UPLOADS, IMAGE_DIR, path.basename(urlFor(src))), data);
    sizes.set(urlFor(src), { width: info.width, height: info.height });
  }
  for (const block of result.blocks) {
    if (block.type !== "productGrid") continue;
    for (const item of block.items) if (item.image) Object.assign(item.image, sizes.get(item.image.src));
  }

  const blocks = pageBlocksSchema.safeParse(result.blocks);
  if (!blocks.success) issues("page blocks", blocks.error);
  const seo = pageSeoSchema.safeParse(result.seo);
  if (!seo.success) issues("page SEO", seo.error);
  const site = siteSchema.safeParse(result.site);
  if (!site.success) issues("site settings", site.error);
  if (!process.env.DATABASE_URL) fail("DATABASE_URL is not set (see .env.example)");
  const db = createPrismaClient();

  // The reference theme, keeping image settings already chosen in Appearance → Images.
  const reference = JSON.parse(readFileSync(path.resolve("spec/examples/menu-price-guide.template.json"), "utf8"));
  const current = themeSchema.safeParse((await db.setting.findUnique({ where: { key: "theme" } }))?.value);
  const card = current.success ? current.data.images.card : undefined;
  const imageSettings = card && (card.radius || card.aspect !== "1/1" || card.fit !== "contain") ? { card } : { card: { aspect: "1/1", fit: "contain", radius: "lg" } };
  const theme = themeSchema.safeParse({ ...reference.theme, images: imageSettings });
  if (!theme.success) issues("theme", theme.error);
  for (const [id, menu] of Object.entries(result.menus)) {
    const items = menuItemsSchema.safeParse(menu.items);
    if (!items.success) issues(`menu ${id}`, items.error);
  }

  const json = (v: unknown) => v as Prisma.InputJsonValue;
  try {
    const setting = (key: string, value: unknown) => db.setting.upsert({ where: { key }, update: { value: json(value) }, create: { key, value: json(value) } });
    await db.$transaction([
      db.page.upsert({
        where: { slug: "home" },
        update: { title: result.title, blocks: json(blocks.data), seo: json(seo.data), status: "PUBLISHED" },
        create: { slug: "home", title: result.title, blocks: json(blocks.data), seo: json(seo.data), status: "PUBLISHED", publishedAt: new Date() },
      }),
      ...Object.entries(result.menus).map(([id, m]) =>
        db.menu.upsert({ where: { id }, update: { name: m.name, items: json(m.items) }, create: { id, name: m.name, items: json(m.items) } }),
      ),
      setting("theme", theme.data),
      setting("site", site.data),
      setting("icons", [...new Set([...blockIcons(blocks.data), ...siteIcons(site.data)])].sort()),
    ]);
    // An existing page that was never published still needs a date.
    await db.page.updateMany({ where: { slug: "home", publishedAt: null }, data: { publishedAt: new Date() } });
  } finally {
    await db.$disconnect();
  }

  const menuSections = result.blocks.filter((b) => b.type === "productGrid").length - 1;
  console.log(`Imported "${result.title}": ${result.blocks.length} blocks, ${menuSections} menu sections, ${result.cards.length} cards, ${images.length} photos.`);
  console.log("Homepage set. Open http://localhost:3000/ (restart the dev server if it was running before a migration).");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
