import "server-only";
import { db } from "@/lib/db";
import { publicPostWhere } from "@/posts/status";

export type Crumb = { label: string; href: string };

// Parent hierarchy from Starbucks-USA-SEO-Page-Plan.xlsx ("Page Map" -> Parent URL).
const PARENT_OF: Record<string, string> = {
  "starbucks-drinks-menu": "",
  "starbucks-coffee-menu": "starbucks-drinks-menu",
  "starbucks-tea-menu": "starbucks-drinks-menu",
  "starbucks-food-menu": "",
  "starbucks-breakfast-menu": "starbucks-food-menu",
  "starbucks-lunch-sandwich-menu": "starbucks-food-menu",
  "starbucks-bakery-menu": "starbucks-food-menu",
  "starbucks-frappuccino-menu": "starbucks-drinks-menu",
  "starbucks-refreshers-menu": "starbucks-drinks-menu",
  "starbucks-cold-brew-menu": "starbucks-coffee-menu",
  "starbucks-iced-coffee-menu": "starbucks-coffee-menu",
  "starbucks-matcha-menu": "starbucks-tea-menu",
  "starbucks-chai-menu": "starbucks-tea-menu",
  "starbucks-protein-drinks-menu": "starbucks-drinks-menu",
  "starbucks-seasonal-menu": "",
  "starbucks-fall-menu": "starbucks-seasonal-menu",
  "starbucks-holiday-menu": "starbucks-seasonal-menu",
  "starbucks-new-menu": "starbucks-seasonal-menu",
  "starbucks-secret-menu": "starbucks-drinks-menu",
  "starbucks-nutrition-menu": "",
  "starbucks-caffeine-menu": "starbucks-nutrition-menu",
  "starbucks-allergen-menu": "starbucks-nutrition-menu",
  "starbucks-sizes": "starbucks-drinks-menu",
  "starbucks-customizations": "starbucks-drinks-menu",
  "starbucks-low-calorie-menu": "starbucks-nutrition-menu",
  "starbucks-dairy-free-menu": "starbucks-nutrition-menu",
  "starbucks-gluten-free-menu": "starbucks-nutrition-menu",
  "starbucks-latte-menu": "starbucks-coffee-menu",
  "starbucks-espresso-menu": "starbucks-coffee-menu",
  "starbucks-shaken-espresso-menu": "starbucks-coffee-menu",
  "starbucks-caramel-drinks": "starbucks-drinks-menu",
  "starbucks-mocha-menu": "starbucks-coffee-menu",
  "starbucks-hot-chocolate-menu": "starbucks-drinks-menu",
  "starbucks-medicine-ball": "starbucks-tea-menu",
  "starbucks-pink-drink": "starbucks-refreshers-menu",
  "starbucks-mango-dragonfruit-menu": "starbucks-refreshers-menu",
  "starbucks-strawberry-drinks": "starbucks-drinks-menu",
  "starbucks-lemonade-menu": "starbucks-drinks-menu",
  "starbucks-energy-drinks-menu": "starbucks-drinks-menu",
  "starbucks-bottled-drinks-menu": "starbucks-drinks-menu",
  "starbucks-egg-bites-menu": "starbucks-breakfast-menu",
  "starbucks-cake-pops-menu": "starbucks-bakery-menu",
  "starbucks-protein-boxes-menu": "starbucks-lunch-sandwich-menu",
  "starbucks-snacks-menu": "starbucks-food-menu",
  "starbucks-high-protein-food": "starbucks-food-menu",
  "starbucks-winter-menu": "starbucks-seasonal-menu",
  "starbucks-spring-menu": "starbucks-seasonal-menu",
  "starbucks-summer-menu": "starbucks-seasonal-menu",
  "starbucks-valentines-menu": "starbucks-seasonal-menu",
  "starbucks-halloween-menu": "starbucks-seasonal-menu",
  "starbucks-pumpkin-menu": "starbucks-fall-menu",
  "starbucks-red-cup-day": "starbucks-holiday-menu",
  "starbucks-secret-menu-frappuccinos": "starbucks-secret-menu",
  "starbucks-secret-menu-refreshers": "starbucks-secret-menu",
  "starbucks-secret-menu-coffee": "starbucks-secret-menu",
  "starbucks-secret-menu-tea": "starbucks-secret-menu",
  "starbucks-themed-secret-menus": "starbucks-secret-menu",
  "starbucks-vegan-menu": "starbucks-nutrition-menu",
  "starbucks-sugar-free-menu": "starbucks-nutrition-menu",
  "starbucks-keto-menu": "starbucks-nutrition-menu",
  "starbucks-decaf-menu": "starbucks-coffee-menu",
  "starbucks-caffeine-free-menu": "starbucks-nutrition-menu",
  "starbucks-kids-menu": "starbucks-drinks-menu",
  "starbucks-syrups-menu": "starbucks-customizations",
  "starbucks-cold-foam-menu": "starbucks-customizations",
  "starbucks-milk-options": "starbucks-customizations",
  "starbucks-nutrition-calculator": "starbucks-nutrition-menu",
  "starbucks-ordering-delivery": "",
  "starbucks-rewards-refills": "starbucks-ordering-delivery",
  "starbucks-cheap-drinks": "",
  "starbucks-coffee-traveler-catering": "starbucks-ordering-delivery",
  "starbucks-menu-near-me": "starbucks-ordering-delivery",
  "starbucks-licensed-cafe-menus": "starbucks-ordering-delivery",
  "target-starbucks-menu": "starbucks-licensed-cafe-menus",
  "barnes-noble-starbucks-menu": "starbucks-licensed-cafe-menus",
  "disneyland-starbucks-menu": "starbucks-licensed-cafe-menus",
  "disney-world-starbucks-menu": "starbucks-licensed-cafe-menus",
  "ncl-starbucks-menu": "starbucks-licensed-cafe-menus",
  "starbucks-reserve-menu": "",
  "starbucks-reserve-chicago-menu": "starbucks-reserve-menu",
  "starbucks-reserve-new-york-menu": "starbucks-reserve-menu",
  "original-starbucks-menu": "",
  "starbucks-discontinued-menu": "starbucks-new-menu",
  "starbucks-puppuccino": "starbucks-secret-menu",
  "starbucks-iced-coffee-vs-cold-brew": "starbucks-coffee-menu",
};

const SHORT_LABEL: Record<string, string> = {
  "starbucks-drinks-menu": "Drinks Menu",
  "starbucks-coffee-menu": "Coffee Menu",
  "starbucks-tea-menu": "Tea Menu",
  "starbucks-food-menu": "Food Menu",
  "starbucks-breakfast-menu": "Breakfast Menu",
  "starbucks-lunch-sandwich-menu": "Lunch & Sandwiches",
  "starbucks-bakery-menu": "Bakery & Desserts",
  "starbucks-frappuccino-menu": "Frappuccino Menu",
  "starbucks-refreshers-menu": "Refreshers Menu",
  "starbucks-seasonal-menu": "Seasonal Menu",
  "starbucks-fall-menu": "Fall Menu",
  "starbucks-holiday-menu": "Holiday Menu",
  "starbucks-new-menu": "New Menu",
  "starbucks-secret-menu": "Secret Menu",
  "starbucks-nutrition-menu": "Nutrition Menu",
  "starbucks-customizations": "Customizations",
  "starbucks-ordering-delivery": "Ordering & Delivery",
  "starbucks-licensed-cafe-menus": "Licensed Cafés",
  "starbucks-reserve-menu": "Starbucks Reserve",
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
