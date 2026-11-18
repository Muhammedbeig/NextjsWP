import { describe, expect, it } from "vitest";
import { toItems, toRows } from "./menu-rows";

describe("menu rows", () => {
  it("round-trips nested menus", () => {
    const items = [{ label: "Blog", href: "/blog", children: [{ label: "News", href: "/blog/category/news" }] }, { label: "About" }];
    expect(toItems(toRows(items))).toEqual(items);
  });

  it("promotes a leading sub-item and drops blank links", () => {
    expect(toItems([{ label: "A", href: " ", depth: 1 }, { label: "B", href: "/b", depth: 1 }])).toEqual([
      { label: "A", children: [{ label: "B", href: "/b" }] },
    ]);
  });
});
