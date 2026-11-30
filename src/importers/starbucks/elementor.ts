// Section anchors from an Elementor export: each element with an `_element_id` and the first heading inside it.
// Lets imported sections keep the ids that the articles' "#jump" links point to.

type El = { elType?: string; widgetType?: string; settings?: Record<string, unknown>; elements?: El[] };

export const headingKey = (text: string) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

function firstHeading(el: El): string | null {
  if (el.widgetType === "heading" && typeof el.settings?.title === "string") return el.settings.title;
  for (const c of el.elements ?? []) {
    const h = firstHeading(c);
    if (h) return h;
  }
  return null;
}

const ANCHOR = /^[a-z][a-z0-9-]{0,59}$/;

export function elementorAnchors(json: unknown): Map<string, string> {
  const map = new Map<string, string>();
  const root = json as { content?: El[] } | El[];
  const list = Array.isArray(root) ? root : (root?.content ?? []);
  const walk = (els: El[]) => {
    for (const el of els) {
      const id = el.settings?._element_id;
      if (typeof id === "string" && ANCHOR.test(id)) {
        const h = firstHeading(el);
        if (h && !map.has(headingKey(h))) map.set(headingKey(h), id);
      }
      walk(el.elements ?? []);
    }
  };
  walk(list);
  return map;
}
