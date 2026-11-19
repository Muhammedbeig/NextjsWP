// Edit markers for the visual editor's canvas. On the public site `edit` is undefined and nothing is added.
//   data-edit-block="blocks.3"            a whole block (select, outline)
//   data-edit-item="blocks.3.items.2"     an item inside a block (a card, a size, a question)
//   data-edit-text="blocks.3.items.2.name" a plain text field, editable in place

export type Edit = { block: number } | undefined;

type Kind = "block" | "item" | "text";

function attrs(edit: Edit, kind: Kind, rel?: string): Record<string, string> {
  if (!edit) return {};
  return { [`data-edit-${kind}`]: rel ? `blocks.${edit.block}.${rel}` : `blocks.${edit.block}` };
}

export const editBlock = (edit: Edit) => attrs(edit, "block");
export const editItem = (edit: Edit, rel: string) => attrs(edit, "item", rel);
export const editText = (edit: Edit, rel: string) => attrs(edit, "text", rel);
