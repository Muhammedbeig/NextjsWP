import Link from "next/link";

// Plain site chrome until the header & footer builder lands (M3).
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="text-lg font-bold tracking-tight">
            NoCode CMS
          </Link>
          <nav aria-label="Main" className="flex gap-5 text-sm font-medium text-slate-700">
            <Link href="/blog" className="hover:text-slate-950">
              Blog
            </Link>
            <Link href="/authors" className="hover:text-slate-950">
              Authors
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} NoCode CMS
      </footer>
    </div>
  );
}
