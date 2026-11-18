"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ui } from "@/components/ui/styles";
import { slugify } from "@/lib/slug";
import { toItems, toRows, type MenuRow } from "@/site-parts/menu-rows";
import type { MenuItem } from "@/site-parts/menus";
import { deleteMenuAction, saveMenuAction } from "../appearance/actions";

type MenuData = { id: string; name: string; items: MenuItem[] };

const iconBtn = "h-8 w-8 rounded border border-slate-200 text-sm hover:bg-slate-100 disabled:opacity-30";

function RowsEditor({ rows, onChange }: { rows: MenuRow[]; onChange: (rows: MenuRow[]) => void }) {
  const set = (i: number, patch: Partial<MenuRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: number) => {
    const next = [...rows];
    const [row] = next.splice(i, 1);
    next.splice(i + d, 0, row!);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {rows.length === 0 && <p className={ui.muted}>No items yet.</p>}
      {rows.map((row, i) => (
        <div key={i} className={`flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 ${row.depth ? "ml-8" : ""}`}>
          <input aria-label="Label" value={row.label} onChange={(e) => set(i, { label: e.target.value })} placeholder="Label" className={`${ui.input} min-w-32 flex-1`} />
          <input aria-label="Link" value={row.href} onChange={(e) => set(i, { href: e.target.value })} placeholder="/page or https://… (optional)" className={`${ui.input} min-w-40 flex-[2]`} />
          <div className="flex gap-1">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className={iconBtn}>↑</button>
            <button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className={iconBtn}>↓</button>
            {row.depth === 0 ? (
              <button type="button" aria-label="Make sub-item" title="Make sub-item" disabled={i === 0} onClick={() => set(i, { depth: 1 })} className={iconBtn}>→</button>
            ) : (
              <button type="button" aria-label="Make top-level item" title="Make top-level item" onClick={() => set(i, { depth: 0 })} className={iconBtn}>←</button>
            )}
            <button type="button" aria-label="Remove item" onClick={() => onChange(rows.filter((_, j) => j !== i))} className={`${iconBtn} hover:text-red-600`}>×</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, { label: "", href: "", depth: 0 }])} className={ui.button}>
        + Add item
      </button>
    </div>
  );
}

export function MenusEditor({ initial }: { initial: MenuData[] }) {
  const router = useRouter();
  const [menus, setMenus] = useState(initial);
  const [selected, setSelected] = useState(initial[0]?.id ?? "");
  const [rows, setRows] = useState<MenuRow[]>(toRows(initial[0]?.items ?? []));
  const [name, setName] = useState(initial[0]?.name ?? "");
  const [newName, setNewName] = useState("");
  const [message, setMessage] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const open = (menu: MenuData) => {
    setSelected(menu.id);
    setRows(toRows(menu.items));
    setName(menu.name);
    setMessage(null);
  };

  const create = () => {
    const id = slugify(newName);
    if (!id) return setMessage({ error: "Enter a menu name." });
    if (menus.some((m) => m.id === id)) return setMessage({ error: `A menu with the ID “${id}” already exists.` });
    const menu = { id, name: newName.trim(), items: [] };
    setMenus([...menus, menu]);
    setNewName("");
    open(menu);
  };

  const save = () =>
    startTransition(async () => {
      const items = toItems(rows);
      const res = await saveMenuAction(selected, name, items);
      if (!res.ok) return setMessage({ error: res.error });
      setMenus(menus.map((m) => (m.id === selected ? { ...m, name, items } : m)));
      setMessage({ ok: "Saved" });
      router.refresh();
    });

  const remove = () => {
    if (!window.confirm(`Delete the menu “${name}”? Headers and footers that use it will show nothing there.`)) return;
    startTransition(async () => {
      await deleteMenuAction(selected);
      const rest = menus.filter((m) => m.id !== selected);
      setMenus(rest);
      if (rest[0]) open(rest[0]);
      else {
        setSelected("");
        setRows([]);
      }
    });
  };

  return (
    <div className="grid gap-5 md:grid-cols-[14rem_1fr]">
      <div className="space-y-3">
        <ul className="space-y-1">
          {menus.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => open(m)}
                aria-current={m.id === selected}
                className={`w-full rounded-md px-3 py-2 text-left text-sm ${m.id === selected ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}
              >
                <span className="block font-medium">{m.name}</span>
                <span className={`block text-xs ${m.id === selected ? "text-slate-300" : "text-slate-500"}`}>{m.id}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-1">
          <input aria-label="New menu name" value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()} placeholder="New menu name" className={ui.input} />
          <button type="button" onClick={create} className={ui.button}>
            Add
          </button>
        </div>
      </div>

      {selected ? (
        <div className={`${ui.card} space-y-4`}>
          <div className="flex flex-wrap items-end gap-3">
            <label className="block flex-1">
              <span className={ui.label}>Menu name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={ui.input} />
            </label>
            <span className="pb-2 text-xs text-slate-500">ID: {selected}</span>
          </div>
          <RowsEditor rows={rows} onChange={setRows} />
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button type="button" disabled={pending} onClick={save} className={ui.primary}>
              {pending ? "Saving…" : "Save menu"}
            </button>
            {message?.ok && <span role="status" className="text-sm text-emerald-700">{message.ok}</span>}
            {message?.error && <span role="alert" className="text-sm text-red-600">{message.error}</span>}
            <button type="button" onClick={remove} disabled={pending} className={`${ui.danger} ml-auto`}>
              Delete menu
            </button>
          </div>
        </div>
      ) : (
        <p className={`${ui.card} text-slate-500`}>Create a menu to start.</p>
      )}
    </div>
  );
}
