import { describe, expect, it } from "vitest";
import { createHistory, LIMIT, push, redo, undo } from "./history";
import { duplicateAt, getAt, insertAt, moveItem, parsePath, removeAt, setAt } from "./paths";

const page = { blocks: [{ type: "hero", title: "A" }, { type: "faq", items: [{ q: "1" }, { q: "2" }, { q: "3" }] }] };

describe("paths", () => {
  it("parses paths and refuses odd ones", () => {
    expect(parsePath("blocks.1.items.0.q")).toEqual(["blocks", 1, "items", 0, "q"]);
    expect(() => parsePath("blocks[0]")).toThrow();
    expect(() => parsePath("")).toThrow();
  });

  it("sets values without changing the original, sharing untouched branches", () => {
    const next = setAt(page, ["blocks", 0, "title"], "B");
    expect(getAt(next, ["blocks", 0, "title"])).toBe("B");
    expect(page.blocks[0]!.title).toBe("A");
    expect(next.blocks[1]).toBe(page.blocks[1]);
    const removed = setAt(page, ["blocks", 0, "title"], undefined);
    expect(removed.blocks[0]).toEqual({ type: "hero" });
  });

  it("inserts, removes, moves and duplicates list items", () => {
    const list = ["blocks", 1, "items"];
    expect(getAt(insertAt(page, list, 1, { q: "x" }), list)).toEqual([{ q: "1" }, { q: "x" }, { q: "2" }, { q: "3" }]);
    expect(getAt(removeAt(page, list, 0), list)).toEqual([{ q: "2" }, { q: "3" }]);
    expect(getAt(moveItem(page, list, 0, 2), list)).toEqual([{ q: "2" }, { q: "3" }, { q: "1" }]);
    const dup = duplicateAt(page, list, 1);
    expect(getAt(dup, list)).toEqual([{ q: "1" }, { q: "2" }, { q: "2" }, { q: "3" }]);
    expect((dup.blocks[1] as { items: unknown[] }).items[1]).not.toBe((dup.blocks[1] as { items: unknown[] }).items[2]);
    expect(moveItem(page, list, 9, 0)).toEqual(page);
  });
});

describe("history", () => {
  it("undoes and redoes, and a new change clears redo", () => {
    let h = createHistory(1);
    h = push(h, 2);
    h = push(h, 3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = redo(h);
    expect(h.present).toBe(3);
    h = undo(push(undo(h), 9));
    expect(h.present).toBe(2);
    expect(redo(h).present).toBe(9);
    expect(undo(createHistory(1))).toEqual(createHistory(1));
  });

  it("merges typing into one step and keeps at most LIMIT steps", () => {
    let h = push(createHistory("a"), "ab");
    h = push(h, "abc", true);
    expect(undo(h).present).toBe("a");
    let big = createHistory(0);
    for (let i = 1; i <= LIMIT + 20; i++) big = push(big, i);
    expect(big.past).toHaveLength(LIMIT);
  });
});
