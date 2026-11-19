import { editItem, editText, type Edit } from "./edit";
import type { Table } from "./schema";

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" };

// Scrolls sideways inside its rounded frame on narrow screens; the first column stays readable.
// `at` is the table's path inside the block (e.g. "table" or "comparison"), for the editor's markers.
export function TableView({ table, id, edit, at }: { table: Table; id: string; edit?: Edit; at?: string }) {
  const t = (rel: string) => (at ? editText(edit, `${at}.${rel}`) : {});
  return (
    <div className="overflow-hidden rounded-2xl bg-surface-lowest shadow-md">
      <div className="overflow-x-auto">
        <table id={id} className="tabular w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-surface-low text-[11px] font-bold uppercase tracking-wider text-secondary">
              {table.columns.map((c, ci) => (
                <th key={c.key} scope="col" className={`px-4 py-3 ${ALIGN[c.align]} ${c.emphasis ? "bg-primary/5 text-primary" : ""}`} {...t(`columns.${ci}.label`)}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} data-group={row.group} className="border-t border-surface-mid hover:bg-surface-low/60" {...(at ? editItem(edit, `${at}.rows.${i}`) : {})}>
                {table.columns.map((c, j) => {
                  const value = row.cells[c.key] ?? "—";
                  const cls = `px-4 py-3 ${ALIGN[c.align]} ${c.emphasis ? "bg-primary/5 font-bold text-primary" : ""}`;
                  const marker = row.cells[c.key] !== undefined ? t(`rows.${i}.cells.${c.key}`) : {};
                  return j === 0 ? (
                    <th key={c.key} scope="row" className={`${cls} font-semibold text-fg`} {...marker}>
                      {value}
                    </th>
                  ) : (
                    <td key={c.key} className={`${cls} ${c.emphasis ? "" : "text-fg"}`} {...marker}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
