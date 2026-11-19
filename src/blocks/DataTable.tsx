import { TableFilter } from "./islands/TableFilter";
import type { BlockOf } from "./schema";
import { Section } from "./Section";
import { TableView } from "./TableView";

export function DataTable({ block, colors, index }: { block: BlockOf<"dataTable">; colors: Record<string, string>; index: number }) {
  const id = `table-${block.anchor ?? index}`;
  return (
    <Section
      block={block}
      colors={colors}
      aside={block.filter ? <TableFilter target={id} label={block.filter.label} allLabel={block.filter.allLabel} options={block.filter.options} /> : undefined}
    >
      <TableView table={block.table} id={id} />
      {(block.footnote || block.footnoteEnd) && (
        <div className="mt-3 flex flex-col justify-between gap-1 text-xs text-muted sm:flex-row">
          <span>{block.footnote}</span>
          <span>{block.footnoteEnd}</span>
        </div>
      )}
    </Section>
  );
}
