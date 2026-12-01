import type { Block, PageSeo, StructuredDataSettings } from "@/blocks/schema";
import type { SiteConfig } from "@/site-parts/schema";

// Structured data for a page, built from its blocks and the site settings (pure; rendered by PageView).
// Honest by design: no Offer prices (the menu prices are estimates shown on the page), no ratings.

type Node = Record<string, unknown>;
export type PageForGraph = { title: string; slug: string; blocks: Block[]; seo: PageSeo; updatedAt?: Date };
export type GraphInput = {
  page: PageForGraph;
  site: SiteConfig;
  isHome: boolean;
  url: (path: string) => string;
  breadcrumbs?: { label: string; href: string }[];
};

const ON: StructuredDataSettings = { website: true, breadcrumbs: true, faq: true, menu: true, custom: [] };

export function structuredDataSettings(seo: PageSeo): StructuredDataSettings {
  return { ...ON, ...seo.structuredData };
}

const absolute = (src: string, url: (p: string) => string) => (src.startsWith("/") ? url(src) : src);

function siteNodes(site: SiteConfig, url: GraphInput["url"]): Node[] {
  const org = site.organization;
  const logo = org?.logo ?? site.header.logo?.image?.src;
  const orgId = url("/#organization");
  const searchPath = site.header.search?.action ?? "/search";
  return [
    {
      "@type": "WebSite",
      "@id": url("/#website"),
      url: url("/"),
      name: site.title,
      ...(site.tagline ? { description: site.tagline } : {}),
      inLanguage: site.lang,
      publisher: { "@id": orgId },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${url(searchPath)}?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": org?.type ?? "Organization",
      "@id": orgId,
      name: org?.name || site.title,
      url: url("/"),
      ...(logo ? { logo: { "@type": "ImageObject", url: absolute(logo, url) } } : {}),
      ...(org?.description ? { description: org.description } : {}),
      ...(org?.sameAs.length ? { sameAs: org.sameAs } : {}),
    },
  ];
}

function breadcrumbs(page: PageForGraph, url: GraphInput["url"], pageUrl: string, trail?: GraphInput["breadcrumbs"]): Node {
  const items = trail?.length
    ? trail.map((c, idx) => ({ "@type": "ListItem", position: idx + 1, name: c.label, item: url(c.href) }))
    : [
        { "@type": "ListItem", position: 1, name: "Home", item: url("/") },
        { "@type": "ListItem", position: 2, name: page.title, item: pageUrl },
      ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: items,
  };
}

function faq(blocks: Block[]): Node | null {
  const items = blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  if (!items.length) return null;
  return {
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.question, acceptedAnswer: { "@type": "Answer", text: i.answer } })),
  };
}

// Product grids → one Menu with a section per grid; an item that appears in two grids is listed once.
function menu(blocks: Block[], url: GraphInput["url"], name: string): Node | null {
  const seen = new Set<string>();
  const sections = blocks.flatMap((b) => {
    if (b.type !== "productGrid") return [];
    const items = b.items.filter((i) => !seen.has(i.name) && seen.add(i.name));
    if (!items.length) return [];
    return [
      {
        "@type": "MenuSection",
        name: b.title ?? "Menu",
        hasMenuItem: items.map((i) => ({
          "@type": "MenuItem",
          name: i.name,
          ...(i.description ? { description: i.description } : {}),
          ...(i.image ? { image: absolute(i.image.src, url) } : {}),
          ...(i.calories !== undefined
            ? { nutrition: { "@type": "NutritionInformation", calories: `${i.calories} calories`, ...(i.serving ? { servingSize: i.serving } : {}) } }
            : {}),
        })),
      },
    ];
  });
  return sections.length ? { "@type": "Menu", name, hasMenuSection: sections } : null;
}

function primaryImageNode(page: PageForGraph, url: GraphInput["url"]): Node | null {
  if (page.seo.ogImage) {
    return { "@type": "ImageObject", url: absolute(page.seo.ogImage, url), caption: page.seo.title || page.title };
  }
  for (const b of page.blocks) {
    if (b.type === "productGrid") {
      const first = b.items.find((i) => i.image?.src);
      if (first?.image) {
        return {
          "@type": "ImageObject",
          url: absolute(first.image.src, url),
          caption: first.image.alt || first.name,
          ...(first.image.width ? { width: first.image.width } : {}),
          ...(first.image.height ? { height: first.image.height } : {}),
        };
      }
    }
  }
  return null;
}

export function pageGraph({ page, site, isHome, url, breadcrumbs: trail }: GraphInput): { graph: Node; custom: Node[] } {
  const on = structuredDataSettings(page.seo);
  const pageUrl = isHome ? url("/") : url(`/${page.slug}`);
  const nodes: Node[] = [];
  if (isHome && on.website) nodes.push(...siteNodes(site, url));
  const crumbs = !isHome && on.breadcrumbs ? breadcrumbs(page, url, pageUrl, trail) : null;
  const primaryImage = primaryImageNode(page, url);
  nodes.push({
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: page.seo.title || page.title,
    ...(page.seo.description ? { description: page.seo.description } : {}),
    inLanguage: site.lang,
    isPartOf: { "@id": url("/#website") },
    ...(primaryImage ? { primaryImageOfPage: primaryImage } : {}),
    ...(page.updatedAt ? { dateModified: page.updatedAt.toISOString() } : {}),
    ...(crumbs ? { breadcrumb: { "@id": crumbs["@id"] } } : {}),
  });
  if (crumbs) nodes.push(crumbs);
  const faqNode = on.faq ? faq(page.blocks) : null;
  if (faqNode) nodes.push(faqNode);
  const menuNode = on.menu ? menu(page.blocks, url, page.title) : null;
  if (menuNode) nodes.push(menuNode);
  return { graph: { "@context": "https://schema.org", "@graph": nodes }, custom: on.custom as Node[] };
}

// For a homepage without a page (the latest-posts list).
export function siteGraph(site: SiteConfig, url: GraphInput["url"]): Node {
  return { "@context": "https://schema.org", "@graph": siteNodes(site, url) };
}
