// Shared admin class names, so screens look the same.
export const ui = {
  button:
    "inline-flex items-center justify-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50",
  primary:
    "inline-flex items-center justify-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50",
  danger:
    "inline-flex items-center justify-center gap-1 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50",
  input:
    "w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200",
  label: "mb-1 block text-sm font-medium text-slate-700",
  card: "rounded-xl border border-slate-200 bg-white p-5 shadow-sm",
  h1: "text-2xl font-semibold",
  muted: "text-sm text-slate-500",
};

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  REVIEW: "bg-amber-100 text-amber-800",
  SCHEDULED: "bg-sky-100 text-sky-800",
  PUBLISHED: "bg-emerald-100 text-emerald-800",
  ARCHIVED: "bg-slate-200 text-slate-500",
};

export const statusBadge = (status: string) =>
  `inline-block rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_COLORS[status] ?? STATUS_COLORS.DRAFT}`;
