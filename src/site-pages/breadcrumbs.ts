import "server-only";
import { db } from "@/lib/db";
import { publicPostWhere } from "@/posts/status";

export type Crumb = { label: string; href: string };

// Parent hierarchy from Starbucks-USA-SEO-Page-Plan.xlsx ("Page Map" -> Parent URL), with "starbucks" stripped from URL slugs.
const PARENT_OF: Record<string, string> = {
  "drinks-menu": "",
  "coffee-menu": "drinks-menu",
  "tea-menu": "drinks-menu",
  "food-menu": "",
  "breakfast-menu": "food-menu",
  "lunch-sandwich-menu": "food-menu",
  "bakery-menu": "food-menu",
  "frappuccino-menu": "drinks-menu",
  "refreshers-menu": "drinks-menu",
  "cold-brew-menu": "coffee-menu",
  "iced-coffee-menu": "coffee-menu",
  "matcha-menu": "tea-menu",
  "chai-menu": "tea-menu",
  "protein-drinks-menu": "drinks-menu",
  "seasonal-menu": "",
  "fall-menu": "seasonal-menu",
  "holiday-menu": "seasonal-menu",
  "new-menu": "seasonal-menu",
  "secret-menu": "drinks-menu",
  "nutrition-menu": "",
  "caffeine-menu": "nutrition-menu",
  "allergen-menu": "nutrition-menu",
  "sizes": "drinks-menu",
  "customizations": "drinks-menu",
  "low-calorie-menu": "nutrition-menu",
  "dairy-free-menu": "nutrition-menu",
  "gluten-free-menu": "nutrition-menu",
  "latte-menu": "coffee-menu",
  "espresso-menu": "coffee-menu",
  "shaken-espresso-menu": "coffee-menu",
  "caramel-drinks": "drinks-menu",
  "mocha-menu": "coffee-menu",
  "hot-chocolate-menu": "drinks-menu",
  "medicine-ball": "tea-menu",
  "pink-drink": "refreshers-menu",
  "mango-dragonfruit-menu": "refreshers-menu",
  "strawberry-drinks": "drinks-menu",
  "lemonade-menu": "drinks-menu",
  "energy-drinks-menu": "drinks-menu",
  "bottled-drinks-menu": "drinks-menu",
  "egg-bites-menu": "breakfast-menu",
  "cake-pops-menu": "bakery-menu",
  "protein-boxes-menu": "lunch-sandwich-menu",
  "snacks-menu": "food-menu",
  "high-protein-food": "food-menu",
  "winter-menu": "seasonal-menu",
  "spring-menu": "seasonal-menu",
  "summer-menu": "seasonal-menu",
  "valentines-menu": "seasonal-menu",
  "halloween-menu": "seasonal-menu",
  "pumpkin-menu": "fall-menu",
  "red-cup-day": "holiday-menu",
  "secret-menu-frappuccinos": "secret-menu",
  "secret-menu-refreshers": "secret-menu",
  "secret-menu-coffee": "secret-menu",
  "secret-menu-tea": "secret-menu",
  "themed-secret-menus": "secret-menu",
  "vegan-menu": "nutrition-menu",
  "sugar-free-menu": "nutrition-menu",
  "keto-menu": "nutrition-menu",
  "decaf-menu": "coffee-menu",
  "caffeine-free-menu": "nutrition-menu",
  "kids-menu": "drinks-menu",
  "syrups-menu": "customizations",
  "cold-foam-menu": "customizations",
  "milk-options": "customizations",
  "nutrition-calculator": "nutrition-menu",
  "ordering-delivery": "",
  "rewards-refills": "ordering-delivery",
  "cheap-drinks": "",
  "coffee-traveler-catering": "ordering-delivery",
  "menu-near-me": "ordering-delivery",
  "licensed-cafe-menus": "ordering-delivery",
  "target-menu": "licensed-cafe-menus",
  "barnes-noble-menu": "licensed-cafe-menus",
  "disneyland-menu": "licensed-cafe-menus",
  "disney-world-menu": "licensed-cafe-menus",
  "ncl-menu": "licensed-cafe-menus",
  "reserve-menu": "",
  "reserve-chicago-menu": "reserve-menu",
  "reserve-new-york-menu": "reserve-menu",
  "original-menu": "",
  "discontinued-menu": "new-menu",
  "puppuccino": "secret-menu",
  "iced-coffee-vs-cold-brew": "coffee-menu",
};

const SHORT_LABEL: Record<string, string> = {
  "drinks-menu": "Drinks Menu",
  "coffee-menu": "Coffee Menu",
  "tea-menu": "Tea Menu",
  "food-menu": "Food Menu",
  "breakfast-menu": "Breakfast Menu",
  "lunch-sandwich-menu": "Lunch & Sandwiches",
  "bakery-menu": "Bakery & Desserts",
  "frappuccino-menu": "Frappuccino Menu",
  "refreshers-menu": "Refreshers Menu",
  "seasonal-menu": "Seasonal Menu",
  "fall-menu": "Fall Menu",
  "holiday-menu": "Holiday Menu",
  "new-menu": "New Menu",
  "secret-menu": "Secret Menu",
  "nutrition-menu": "Nutrition Menu",
  "customizations": "Customizations",
  "ordering-delivery": "Ordering & Delivery",
  "licensed-cafe-menus": "Licensed Cafés",
  "reserve-menu": "Starbucks Reserve",
};

// Returns [Home, ...published ancestors, Current Page] per the workbook breadcrumb rule.
export async function pageBreadcrumbs(slug: string, currentTitle: string): Promise<Crumb[]> {
  const chain: string[] = [];
  const seen = new Set<string>([slug]);
  let cur = PARENT_OF[slug];
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    chain.unshift(cur);
    cur = PARENT_OF[cur];
  }

  const published = chain.length
    ? await db.page.findMany({ where: { slug: { in: chain }, ...publicPostWhere(new Date()) }, select: { slug: true, title: true } })
    : [];
  const bySlug = new Map(published.map((p) => [p.slug, p.title]));

  return [
    { label: "Home", href: "/" },
    ...chain
      .filter((s) => bySlug.has(s))
      .map((s) => ({ label: SHORT_LABEL[s] ?? bySlug.get(s)!, href: `/${s}` })),
    { label: SHORT_LABEL[slug] ?? currentTitle, href: `/${slug}` },
  ];
}
