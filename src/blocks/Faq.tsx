import { jsonLd } from "@/lib/json-ld";
import type { BlockOf } from "./schema";
import { CONTAINER } from "./Section";

export function Faq({ block }: { block: BlockOf<"faq"> }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: block.items.map((i) => ({ "@type": "Question", name: i.question, acceptedAnswer: { "@type": "Answer", text: i.answer } })),
  };
  return (
    <section id={block.anchor} className={`scroll-mt-40 ${block.background === "tinted" ? "bg-surface-low" : ""}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <div className={`${CONTAINER} py-10 md:py-12`}>
        <div className="mx-auto mb-8 max-w-2xl text-center">
          {block.eyebrow && <p className="t-eyebrow mb-1 uppercase tracking-wider text-secondary">{block.eyebrow}</p>}
          {block.title && <h2 className="t-h2 text-primary">{block.title}</h2>}
          {block.intro && <p className="t-body mt-2 text-muted">{block.intro}</p>}
        </div>
        <div className={`grid grid-cols-1 items-start gap-4 ${block.columns === 2 ? "md:grid-cols-2" : "mx-auto max-w-3xl"}`}>
          {block.items.map((item) => (
            <details key={item.question} className="group rounded-2xl bg-surface-lowest p-5 shadow-sm open:shadow-md">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold text-fg [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span aria-hidden className="material-symbols-outlined shrink-0 text-primary transition group-open:rotate-180">
                  expand_more
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
