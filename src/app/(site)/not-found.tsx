import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">404</p>
      <h1 className="t-h1 mt-2 text-fg">Page not found</h1>
      <p className="mt-3 text-base text-muted">
        The menu guide you requested is not at this URL. Browse the full US menu or jump to a section below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-(--button-radius) bg-accent px-6 text-sm font-semibold text-on-accent hover:opacity-90">
          Back to Full Menu
        </Link>
        <Link href="/starbucks-drinks-menu" className="inline-flex h-11 items-center rounded-(--button-radius) border border-line bg-card px-5 text-sm font-medium text-fg hover:border-accent">
          Drinks Menu
        </Link>
        <Link href="/starbucks-food-menu" className="inline-flex h-11 items-center rounded-(--button-radius) border border-line bg-card px-5 text-sm font-medium text-fg hover:border-accent">
          Food Menu
        </Link>
      </div>
    </main>
  );
}
