import { CONTAINER } from "@/blocks/Section";
import { LoadingScrollReset } from "@/site-parts/ScrollReset";

const CARDS = Array.from({ length: 6 });
const TABLE_ROWS = Array.from({ length: 5 });

export default function SiteLoading() {
  return (
    <main aria-busy="true" aria-label="Loading page">
      <LoadingScrollReset />
      {/* Hero skeleton matching Hero.tsx */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-surface-low via-page to-page">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-fixed/30 blur-3xl" />
        <div className={`${CONTAINER} relative z-10 py-10`}>
          <div className="mb-4 inline-flex h-7 w-52 items-center gap-2 rounded-full bg-primary/10 px-4">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-primary/50 motion-reduce:animate-none" />
            <span className="h-3 w-36 rounded bg-primary/20" />
          </div>
          <div className="mb-6 max-w-3xl space-y-3">
            <div className="skeleton-shimmer h-10 w-4/5 rounded-xl" />
            <div className="skeleton-shimmer h-5 w-full rounded-lg" />
            <div className="skeleton-shimmer h-5 w-2/3 rounded-lg" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {[96, 112, 88, 120, 100].map((w, i) => (
              <div key={i} style={{ width: w }} className="skeleton-shimmer h-8 rounded-full border border-line" />
            ))}
          </div>
        </div>
      </section>

      {/* Product grid skeleton matching ProductGrid.tsx (1 / 2 / 3 cols) */}
      <section className="py-10">
        <div className={CONTAINER}>
          <div className="mb-6 space-y-2">
            <div className="h-3 w-32 rounded bg-primary/20" />
            <div className="skeleton-shimmer h-7 w-72 max-w-full rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CARDS.map((_, i) => (
              <div key={i} className="flex flex-col justify-between rounded-2xl bg-surface-lowest p-4 shadow-md">
                <div>
                  <div className="skeleton-shimmer aspect-square w-full rounded-xl" />
                  <div className="skeleton-shimmer mt-4 h-5 w-3/4 rounded-md" />
                  <div className="skeleton-shimmer mt-2 h-3.5 w-1/2 rounded" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-surface-mid pt-3">
                  <div className="skeleton-shimmer h-11 rounded-xl" />
                  <div className="skeleton-shimmer h-11 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Table skeleton matching TableView.tsx */}
      <section className="pb-14">
        <div className={CONTAINER}>
          <div className="overflow-hidden rounded-2xl bg-surface-lowest shadow-md">
            <div className="flex gap-6 bg-surface-low px-4 py-3">
              <div className="skeleton-shimmer h-3.5 w-32 rounded" />
              <div className="skeleton-shimmer h-3.5 w-24 rounded" />
              <div className="skeleton-shimmer ml-auto h-3.5 w-20 rounded" />
              <div className="skeleton-shimmer h-3.5 w-16 rounded" />
            </div>
            {TABLE_ROWS.map((_, i) => (
              <div key={i} className="flex items-center gap-6 border-t border-surface-mid px-4 py-3.5">
                <div className="skeleton-shimmer h-4 w-44 rounded" />
                <div className="skeleton-shimmer h-4 w-24 rounded" />
                <div className="skeleton-shimmer ml-auto h-4 w-14 rounded" />
                <div className="skeleton-shimmer h-4 w-12 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
