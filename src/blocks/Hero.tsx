import { Icon } from "@/site-parts/Icon";
import { MenuFilter } from "./islands/MenuFilter";
import type { BlockOf } from "./schema";
import { CONTAINER } from "./Section";

export function Hero({ block, colors }: { block: BlockOf<"hero">; colors: Record<string, string> }) {
  return (
    <section id={block.anchor} className="relative w-full scroll-mt-40 overflow-hidden bg-gradient-to-b from-surface-low via-page to-page">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-fixed/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 h-80 w-80 rounded-full bg-tertiary-fixed/20 blur-3xl" />
      <div className={`${CONTAINER} relative z-10 py-10`}>
        {block.badge && (
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary shadow-sm">
            <span aria-hidden className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
            {block.badge}
          </p>
        )}
        <div className="mb-6 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="t-h1 mb-2 text-primary">
              {block.title} {block.titleAccent && <span className="t-h2 text-tertiary">{block.titleAccent}</span>}
            </h1>
            {block.intro && <p className="t-body max-w-3xl text-muted">{block.intro}</p>}
          </div>
          {block.stats.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row lg:col-span-4 lg:flex-col">
              {block.stats.map((s, i) => (
                <div key={i} className="flex flex-1 items-center gap-4 rounded-xl bg-surface-lowest p-4 shadow-md">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${i % 2 ? "bg-secondary-fixed text-secondary" : "bg-primary-fixed text-primary"}`}>
                    <Icon icon={s.icon} colors={colors} size={22} />
                  </span>
                  <span>
                    <span className="t-h3 block font-bold text-fg">{s.title}</span>
                    <span className="t-eyebrow block normal-case tracking-normal text-muted">{s.text}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {block.search && <MenuFilter placeholder={block.search.placeholder} allLabel={block.search.allLabel} chips={block.chips} />}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted">
          {block.note && (
            <p className="flex items-center gap-1.5">
              <Icon icon={block.note.icon} colors={colors} size={16} />
              <span>{block.note.text}</span>
            </p>
          )}
          {block.legend.length > 0 && (
            <ul className="flex flex-wrap items-center gap-4">
              {block.legend.map((l) => (
                <li key={l} className="flex items-center gap-1">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {l}
                </li>
              ))}
            </ul>
          )}
        </div>
        {block.links.length > 0 && (
          <nav aria-label="Jump to" className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Jump to:</span>
            {block.links.map((l) => (
              <a key={l.href} href={l.href} className="rounded-full border border-line bg-surface-lowest px-3 py-1 font-medium text-primary hover:bg-surface-low">
                {l.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
