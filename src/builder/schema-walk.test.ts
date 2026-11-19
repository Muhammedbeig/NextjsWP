import { describe, expect, it } from "vitest";
import { blockSchema, pageBlocksSchema } from "@/blocks/schema";
import { BLOCK_PRESETS } from "./presets";
import { choices, emptyValue, fieldKind, itemLabel, labelOf, objectFields, schemaAt } from "./schema-walk";

const blocks = pageBlocksSchema.parse([
  { type: "hero", title: "Hi", stats: [{ title: "75 Items", text: "x" }] },
  {
    type: "productGrid",
    items: [{ name: "Latte", image: { src: "/uploads/a.jpg", alt: "" }, sizes: [{ size: "Tall", price: "$4" }] }],
  },
  { type: "faq", items: [{ question: "Q?", answer: "A." }] },
]);

describe("block presets", () => {
  it("cover every block type and are valid", () => {
    const options = (blockSchema as unknown as { _zod: { def: { options: unknown[] } } })._zod.def.options;
    expect(BLOCK_PRESETS).toHaveLength(options.length);
    for (const p of BLOCK_PRESETS) expect(blockSchema.safeParse(p.value).success, p.type).toBe(true);
  });
});

describe("schema walking", () => {
  it("finds the schema at any path, choosing the block type from the value", () => {
    const at = (p: (string | number)[]) => schemaAt(pageBlocksSchema, blocks, p);
    expect(objectFields(at([0])!).map(([k]) => k)).toContain("titleAccent");
    expect(objectFields(at([1, "items", 0])!).map(([k]) => k)).toContain("sizes");
    expect(fieldKind("price", at([1, "items", 0, "sizes", 0, "price"])!)).toBe("text");
    expect(fieldKind("answer", at([2, "items", 0, "answer"])!)).toBe("textarea");
    expect(at([0, "nope"])).toBeNull();
  });

  it("classifies fields into editor controls", () => {
    const hero = schemaAt(pageBlocksSchema, blocks, [0])!;
    const kinds = Object.fromEntries(objectFields(hero).map(([k, s]) => [k, fieldKind(k, s)]));
    expect(kinds).toMatchObject({ type: "hidden", title: "text", intro: "textarea", eyebrowIcon: "icon", background: "choice", stats: "list", links: "list", search: "group" });
    const card = schemaAt(pageBlocksSchema, blocks, [1, "items", 0])!;
    const cardKinds = Object.fromEntries(objectFields(card).map(([k, s]) => [k, fieldKind(k, s)]));
    expect(cardKinds).toMatchObject({ image: "image", calories: "number", badges: "list" });
    const rich = schemaAt(pageBlocksSchema, [{ type: "richText", doc: { type: "doc" } }], [0])!;
    expect(fieldKind("doc", objectFields(rich).find(([k]) => k === "doc")![1])).toBe("richText");
    expect(choices(objectFields(hero).find(([k]) => k === "background")![1])).toEqual(["default", "tinted"]);
  });

  it("makes valid empty values for every block type", () => {
    const options = (blockSchema as unknown as { _zod: { def: { options: { _zod: { def: { shape: { type: { _zod: { def: { values: string[] } } } } } } }[] } } })._zod.def.options;
    for (const opt of options) {
      const type = opt._zod.def.shape.type._zod.def.values[0]!;
      const value = emptyValue(opt as never) as Record<string, unknown>;
      expect(value.type).toBe(type);
    }
  });

  it("labels keys and items for people", () => {
    expect(labelOf("titleAccent")).toBe("Title accent");
    expect(itemLabel({ question: "Is it hot?" }, 0)).toBe("Is it hot?");
    expect(itemLabel({ cells: { item: "Latte" } }, 0)).toBe("Latte");
    expect(itemLabel({}, 2)).toBe("Item 3");
  });
});
