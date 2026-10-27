// Checks plans/: every plan's name, header and sections, its references to other
// plans, and that README.md lists every plan once, under its folder's heading.
// Run: node plans/check.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const folders = { open: "Open", next: "Next", drafts: "Drafts", done: "Done", discarded: "Discarded" };
const headerFields = ["Found", "Depends on", "Related"];
const requiredSections = ["Problem", "Context", "Cause", "Change", "Verify", "Fixed", "Report"];
const errors = [];

function splitSections(md) {
  const out = {};
  let current = null;
  for (const line of md.split(/\r?\n/)) {
    const heading = line.match(/^## (.+?)\s*$/);
    if (heading) {
      current = heading[1];
      out[current] = [];
    } else if (current) {
      out[current].push(line);
    }
  }
  return out;
}

const readme = readFileSync(join(root, "README.md"), "utf8");
const readmeSections = splitSections(readme);

// Areas are the backticked first cells of the table under "## Areas".
const areas = (readmeSections.Areas ?? [])
  .map((line) => line.match(/^\|\s*`([a-z0-9-]+)`\s*\|/)?.[1])
  .filter(Boolean)
  .sort((a, b) => b.length - a.length);
if (areas.length === 0) errors.push("README.md: no areas found under ## Areas");
for (const title of Object.values(folders)) {
  if (!readmeSections[title]) errors.push(`README.md: missing section ## ${title}`);
}

// Collect plans from every folder.
const plans = new Map(); // slug -> { folder, text }
for (const folder of Object.keys(folders)) {
  const dir = join(root, folder);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)) {
    if (file === ".gitkeep") continue;
    if (!file.endsWith(".md")) {
      errors.push(`${folder}/${file}: plans must be .md files`);
      continue;
    }
    const slug = file.slice(0, -3);
    if (plans.has(slug)) errors.push(`${slug}: found in both ${plans.get(slug).folder}/ and ${folder}/`);
    plans.set(slug, { folder, text: readFileSync(join(dir, file), "utf8") });
  }
}

function checkName(slug, where) {
  const area = areas.find((a) => slug.startsWith(`${a}-`));
  if (!area) {
    errors.push(`${where}: name must start with an area from README.md (${areas.join(", ")})`);
    return;
  }
  const words = slug.slice(area.length + 1).split("-");
  if (words.length < 2 || words.length > 5 || words.some((w) => !/^[a-z0-9]+$/.test(w))) {
    errors.push(`${where}: after the area, the name must be 2-5 lowercase words joined by hyphens`);
  }
}

function checkBody(slug, folder, text) {
  const where = `${folder}/${slug}.md`;
  const lines = text.split(/\r?\n/);
  if (!/^# \S/.test(lines[0] ?? "")) errors.push(`${where}: first line must be the "# Title"`);
  for (const field of headerFields) {
    const line = lines.find((l) => l.startsWith(`- ${field}:`));
    if (!line) {
      errors.push(`${where}: missing header line "- ${field}:"`);
      continue;
    }
    if (field === "Found" && !/^- Found: \d{4}-\d{2}-\d{2}\b/.test(line)) {
      errors.push(`${where}: Found must start with a YYYY-MM-DD date`);
    }
    if (field !== "Found") {
      for (const ref of line.matchAll(/`([a-z0-9-]+)`/g)) {
        if (!plans.has(ref[1])) errors.push(`${where}: ${field} names \`${ref[1]}\`, which is not a plan`);
      }
    }
  }
  const sections = splitSections(text);
  for (const name of requiredSections) {
    if (!sections[name]) errors.push(`${where}: missing section ## ${name}`);
  }
  if (folder === "done" && /^\s*(Not yet\.?)?\s*$/.test((sections.Fixed ?? []).join("\n"))) {
    errors.push(`${where}: a done plan needs Fixed filled in`);
  }
}

for (const [slug, { folder, text }] of plans) {
  checkName(slug, `${folder}/${slug}.md`);
  checkBody(slug, folder, text);
}

// README must list each plan exactly once, under its folder's heading.
const listed = new Map();
for (const [folder, title] of Object.entries(folders)) {
  for (const line of readmeSections[title] ?? []) {
    const m = line.match(/^- \[([^\]]+)\]\(([^)]+)\)/);
    if (!m) continue;
    const [, slug, href] = m;
    if (listed.has(slug)) errors.push(`README.md: ${slug} is listed more than once`);
    listed.set(slug, title);
    if (href !== `${folder}/${slug}.md`) errors.push(`README.md: ${slug} links to ${href}, expected ${folder}/${slug}.md`);
    const plan = plans.get(slug);
    if (!plan) errors.push(`README.md: ${slug} is listed under ${title} but no such plan exists`);
    else if (plan.folder !== folder) errors.push(`README.md: ${slug} is listed under ${title} but lives in ${plan.folder}/`);
  }
}
for (const [slug, { folder }] of plans) {
  if (!listed.has(slug)) errors.push(`README.md: ${slug} (${folder}/) is not listed`);
}

if (errors.length) {
  console.error(errors.map((e) => `- ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s) in plans/`);
  process.exit(1);
}
console.log(`plans/ OK: ${plans.size} plan(s)`);
