// Messages between the editor window and its canvas iframe (same origin only).

export const FROM_CANVAS = "nc-canvas";
export const FROM_EDITOR = "nc-editor";

export type SelectionKind = "block" | "item" | "text";

export type CanvasMessage =
  | { type: typeof FROM_CANVAS; event: "ready" }
  | { type: typeof FROM_CANVAS; event: "select"; path: string | null; kind?: SelectionKind }
  | { type: typeof FROM_CANVAS; event: "text"; path: string; value: string }
  | { type: typeof FROM_CANVAS; event: "text-end"; path: string }
  | { type: typeof FROM_CANVAS; event: "key"; key: "undo" | "redo" | "delete" | "escape" };

// A canvas message without its `type` (distributes over the union, so each event keeps its own fields).
export type CanvasEvent = CanvasMessage extends infer M ? (M extends CanvasMessage ? Omit<M, "type"> : never) : never;

export type EditorMessage =
  | { type: typeof FROM_EDITOR; event: "select"; path: string | null }
  | { type: typeof FROM_EDITOR; event: "refresh" };

export type EditorEvent = EditorMessage extends infer M ? (M extends EditorMessage ? Omit<M, "type"> : never) : never;
