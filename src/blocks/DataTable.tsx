import { editText, type Edit } from "./edit";
import { TableFilter } from "./islands/TableFilter";
import type { BlockOf } from "./schema";
import { Section } from "./Section";
import { TableView } from "./TableView";

export function DataTable({ block, colors, index, edit }: { block: BlockOf<"dataTable">; colors: Record<string, string>; index: number; edit?: Edit }) {
  const id = `table-${block.anchor ?? index}`;
  return (
    <Section
      block={block}
      colors={colors}
      edit={edit}
      aside={block.filter ? <TableFilter target={id} label={block.filter.label} allLabel={block.filter.allLabel} options={block.filter.options} /> : undefined}
    >
      <TableView table={block.table} id={id} edit={edit} at="table" />
      {(block.footnote || block.footnoteEnd) && (
        <div className="mt-3 flex flex-col justify-between gap-1 text-xs text-muted sm:flex-row">
          <span {...editText(edit, "footnote")}>{block.footnote}</span>
          <span {...editText(edit, "footnoteEnd")}>{block.footnoteEnd}</span>
        </div>
      )}
    </Section>
  );
}
