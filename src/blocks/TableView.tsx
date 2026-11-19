import type { Table } from "./schema";

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" };

// Scrolls sideways inside its rounded frame on narrow screens; the first column stays readable.
export function TableView({ table, id }: { table: Table; id: string }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-surface-lowest shadow-md">
      <div className="overflow-x-auto">
        <table id={id} className="tabular w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-surface-low text-[11px] font-bold uppercase tracking-wider text-secondary">
              {table.columns.map((c) => (
                <th key={c.key} scope="col" className={`px-4 py-3 ${ALIGN[c.align]} ${c.emphasis ? "bg-primary/5 text-primary" : ""}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} data-group={row.group} className="border-t border-surface-mid hover:bg-surface-low/60">
                {table.columns.map((c, j) => {
                  const value = row.cells[c.key] ?? "—";
                  const cls = `px-4 py-3 ${ALIGN[c.align]} ${c.emphasis ? "bg-primary/5 font-bold text-primary" : ""}`;
                  return j === 0 ? (
                    <th key={c.key} scope="row" className={`${cls} font-semibold text-fg`}>
                      {value}
                    </th>
                  ) : (
                    <td key={c.key} className={`${cls} ${c.emphasis ? "" : "text-fg"}`}>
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
