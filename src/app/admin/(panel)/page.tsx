import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Dashboard" };

const NEXT_UP = [
  "Blog posts with a visual editor, authors and author pages",
  "Theme colors, fonts and a header & footer builder with live preview",
  "A visual page builder with nested, responsive blocks",
  "Collections with search, filters and sorting, no code",
  "JSON templates: import and export pages or whole sites",
];

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="mt-1 text-slate-500">The admin is set up. Content tools arrive milestone by milestone.</p>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-semibold">What&apos;s next</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          {NEXT_UP.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
