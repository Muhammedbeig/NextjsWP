import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

function fail(message: string): never {
  console.error(`Seed failed: ${message}`);
  process.exit(1);
}

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Admin";

  if (!url) fail("DATABASE_URL is not set (see .env.example)");
  if (!email) fail("SEED_ADMIN_EMAIL is not set (see .env.example)");
  if (!password) fail("SEED_ADMIN_PASSWORD is not set (see .env.example)");
  if (password.length < 12) fail("SEED_ADMIN_PASSWORD must be at least 12 characters");

  const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
  try {
    const passwordHash = await hashPassword(password);
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    await db.user.upsert({
      where: { email },
      update: { name, passwordHash, role: "ADMIN" },
      create: { email, name, passwordHash, role: "ADMIN" },
    });
    console.log(`Admin ${existing ? "updated" : "created"}: ${email}`);
    await seedDemo(db, email);
    if ((await db.menu.count()) === 0) {
      await db.menu.create({
        data: { id: "main", name: "Main menu", items: [{ label: "Blog", href: "/blog" }, { label: "Authors", href: "/authors" }] },
      });
      console.log("Main menu created");
    }
  } finally {
    await db.$disconnect();
  }
}

const text = (t: string) => ({ type: "text", text: t });
const para = (t: string) => ({ type: "paragraph", content: [text(t)] });

// Demo authors and one published post, only on an empty site.
async function seedDemo(db: PrismaClient, adminEmail: string) {
  if ((await db.author.count()) > 0) return;
  const admin = await db.user.findUniqueOrThrow({ where: { email: adminEmail }, select: { id: true } });

  const jane = await db.author.create({
    data: {
      slug: "jane-doe",
      name: "Jane Doe",
      jobTitle: "Senior Food Editor",
      shortBio: "Jane writes about coffee, kitchens and the people behind them.",
      expertise: ["Coffee", "Recipes"],
      socials: { website: "https://example.com" },
    },
  });
  const sam = await db.author.create({
    data: { slug: "sam-lee", name: "Sam Lee", jobTitle: "Contributing Writer", shortBio: "Sam covers food prices and where to eat well for less." },
  });
  const reviewer = await db.author.create({
    data: {
      slug: "aisha-khan",
      name: "Dr. Aisha Khan",
      credentials: "RD",
      jobTitle: "Registered Dietitian",
      shortBio: "Aisha reviews our nutrition advice for accuracy.",
      expertise: ["Nutrition"],
    },
  });

  await db.post.create({
    data: {
      title: "Welcome to the blog",
      slug: "welcome-to-the-blog",
      excerpt: "A first post, written in the no-code editor with two authors and a reviewer.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: admin.id,
      showToc: true,
      content: {
        type: "doc",
        content: [
          para("This post shows what the editor can do. Everything here was made without writing any code."),
          { type: "heading", attrs: { level: 2 }, content: [text("Formatting")] },
          {
            type: "paragraph",
            content: [
              text("Text can be "),
              { ...text("bold"), marks: [{ type: "bold" }] },
              text(", "),
              { ...text("italic"), marks: [{ type: "italic" }] },
              text(" or "),
              { ...text("highlighted"), marks: [{ type: "highlight" }] },
              text("."),
            ],
          },
          { type: "bulletList", content: ["Headings and lists", "Images and videos", "Callouts and tables"].map((t) => ({ type: "listItem", content: [para(t)] })) },
          { type: "heading", attrs: { level: 2 }, content: [text("Callouts")] },
          { type: "callout", attrs: { variant: "tip" }, content: [para("Type / anywhere in the editor to add a block.")] },
        ],
      },
      authors: {
        create: [
          { authorId: jane.id, role: "AUTHOR", order: 0 },
          { authorId: sam.id, role: "CO_AUTHOR", order: 1 },
          { authorId: reviewer.id, role: "REVIEWER", order: 2 },
        ],
      },
      categories: { create: [{ name: "News", slug: "news" }] },
      tags: { create: [{ name: "welcome", slug: "welcome" }] },
    },
  });
  console.log("Demo content created: 3 authors, 1 post");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
