import type { SiteConfig } from "./schema";

export const DEFAULT_SITE: SiteConfig = {
  title: "NoCode CMS",
  tagline: "",
  lang: "en",
  header: {
    layout: "logo-left",
    position: "sticky",
    height: 72,
    shadow: "header",
    logo: { height: 32, title: "NoCode CMS" },
    actions: [],
    nav: { menu: "main", style: "links" },
  },
  footer: {
    layout: "simple",
    columns: [],
    bottom: { copyright: "© {year} NoCode CMS" },
  },
};
