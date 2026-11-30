import { z } from "zod";
import { isSafeUrl } from "@/lib/url";
import { colorValue, iconValue, scaleKey, tokenName, visibility } from "@/theme/values";

// Setting["site"]: identity, header and footer (SPEC.md §7.5).

const text = (max: number) => z.string().trim().max(max);
const link = z
  .string()
  .trim()
  .max(500)
  .refine((v) => isSafeUrl(v), "Links must start with https://, /, #, mailto: or tel:");
const imageSrc = z
  .string()
  .trim()
  .max(500)
  .refine((v) => /^(\/(?![/\\])|https:\/\/)/i.test(v), "Use an uploaded image or an https:// link");

const barItem = z.strictObject({
  icon: iconValue.optional(),
  text: text(200),
  href: link.optional(),
  color: colorValue.optional(),
  visibility: visibility.optional(),
});
export type BarItem = z.infer<typeof barItem>;

export const ACTION_TYPES = ["button", "link", "chip", "avatar"] as const;
const action = z.strictObject({
  type: z.enum(ACTION_TYPES),
  text: text(60).optional(),
  icon: iconValue.optional(),
  href: link.optional(),
  background: colorValue.optional(),
  color: colorValue.optional(),
  visibility: visibility.optional(),
});
export type HeaderAction = z.infer<typeof action>;

export const NAV_STYLES = ["links", "pills", "underline"] as const;
const navActive = z.strictObject({ background: colorValue.optional(), color: colorValue.optional() });

export const HEADER_LAYOUTS = ["logo-left", "logo-center", "logo-search-actions"] as const;

export const headerSchema = z.strictObject({
  layout: z.enum(HEADER_LAYOUTS).default("logo-left"),
  position: z.enum(["static", "sticky", "fixed"]).default("sticky"),
  height: z.number().int().min(40).max(160).default(72),
  background: colorValue.optional(),
  color: colorValue.optional(),
  glass: z.boolean().optional(),
  shadow: scaleKey.optional(),
  announcement: z
    .strictObject({
      enabled: z.boolean().optional(),
      background: colorValue.optional(),
      color: colorValue.optional(),
      start: z.array(barItem).max(6).default([]),
      end: z.array(barItem).max(6).default([]),
      startVisibility: visibility.optional(),
      endVisibility: visibility.optional(),
      dismissible: z.boolean().optional(),
    })
    .optional(),
  logo: z
    .strictObject({
      image: z.strictObject({ src: imageSrc, alt: text(200).default("") }).optional(),
      height: z.number().int().min(16).max(120).default(32),
      title: text(80).optional(),
      titleColor: colorValue.optional(),
      subtitle: text(120).optional(),
    })
    .default({ height: 32 }),
  search: z
    .strictObject({
      enabled: z.boolean().optional(),
      placeholder: text(120).default("Search…"),
      badge: text(30).optional(),
      action: link.optional(),
      visibility: visibility.optional(),
    })
    .optional(),
  actions: z.array(action).max(6).default([]),
  nav: z.strictObject({ menu: tokenName, style: z.enum(NAV_STYLES).default("links"), active: navActive.optional() }).optional(),
  subnav: z
    .strictObject({
      menu: tokenName,
      style: z.enum(NAV_STYLES).default("pills"),
      background: colorValue.optional(),
      active: navActive.optional(),
      scroll: z.enum(["horizontal", "wrap"]).default("horizontal"),
    })
    .optional(),
});
export type HeaderConfig = z.infer<typeof headerSchema>;

export const FOOTER_LAYOUTS = ["simple", "columns", "brand-columns"] as const;

export const footerSchema = z.strictObject({
  layout: z.enum(FOOTER_LAYOUTS).default("simple"),
  background: colorValue.optional(),
  color: colorValue.optional(),
  shadow: scaleKey.optional(),
  brand: z
    .strictObject({
      logo: z.strictObject({ src: imageSrc, alt: text(200).default("") }).optional(),
      icon: iconValue.optional(),
      title: text(80).optional(),
      text: text(600).optional(),
      meta: z.strictObject({ icon: iconValue.optional(), text: text(120) }).optional(),
    })
    .optional(),
  columns: z.array(z.strictObject({ heading: text(60), menu: tokenName })).max(5).default([]),
  author: z
    .strictObject({
      heading: text(80).default("About the author"),
      name: text(100),
      href: link.optional(),
      role: text(120).optional(),
      bio: text(500).optional(),
    })
    .optional(),
  notice: z.strictObject({ icon: iconValue.optional(), title: text(120).optional(), body: text(4000) }).optional(),
  bottom: z
    .strictObject({ copyright: text(300).optional(), menu: tokenName.optional() })
    .default({}),
});
export type FooterConfig = z.infer<typeof footerSchema>;

// Who publishes the site, for search engines (Organization / WebSite structured data on the homepage).
export const ORGANIZATION_TYPES = ["Organization", "LocalBusiness", "Restaurant", "NewsMediaOrganization", "OnlineBusiness"] as const;
export const organizationSchema = z.strictObject({
  type: z.enum(ORGANIZATION_TYPES).default("Organization"),
  name: text(120).optional(), // default: the site title
  logo: imageSrc.optional(), // default: the header logo image
  description: text(300).optional(),
  sameAs: z.array(z.string().trim().max(500).regex(/^https:\/\//, "Use full https:// profile links")).max(20).default([]),
});
export type OrganizationConfig = z.infer<typeof organizationSchema>;

export const siteSchema = z.strictObject({
  title: text(120).min(1, "Enter a site title"),
  tagline: text(200).optional(),
  lang: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/, "Use a language code like en or en-GB").default("en"),
  favicon: imageSrc.optional(),
  homepage: z.string().regex(/^[a-z0-9][a-z0-9/-]{0,199}$/, "Use a page slug").optional(),
  organization: organizationSchema.optional(),
  header: headerSchema,
  footer: footerSchema,
});
export type SiteConfig = z.infer<typeof siteSchema>;
export type SiteConfigInput = z.input<typeof siteSchema>;
