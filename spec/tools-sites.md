# Tools websites (spec, not built yet)

Decided 2026-11-19: tools sites (calculators, converters, quizzes) are built from **built-in, configurable tool blocks** coded in this app. Editors never paste HTML or JavaScript (SPEC.md §16). Build this when the first tools site starts.

## Principles

- A tool is a block like any other (`src/blocks/`): a zod schema of typed settings, a server-rendered shell (SEO text, labels, results area), and one small client island that does the maths in the browser.
- Settings are data only: labels, units, ranges, defaults, formulas chosen from a fixed list, result texts. No user-written expressions are evaluated as code. Where a formula must be configurable, use a tiny safe expression language (numbers, + − × ÷, parentheses, named inputs, `min/max/round`) parsed by our own parser, never `eval`/`new Function`.
- Works without JavaScript as far as possible: the page renders the explanation, the inputs and a worked example on the server; JavaScript adds live results.
- Lightweight: no charting or maths libraries unless a tool can't exist without one; each tool's island stays small.
- Every tool emits its own structured data where it fits (`SoftwareApplication`/`WebApplication`, `HowTo`, `FAQPage`) and supports the page's normal SEO fields.
- Results can be shared: inputs mirrored in the URL query (`?weight=70&height=175`), so a result is a link.

## First tool blocks (when needed)

| Block | What it does | Settings |
|-------|--------------|----------|
| `calculator` | Inputs → one or more results from a safe formula | inputs (number/select/toggle, unit, min/max/step, default), formulas, result format (number, currency, percent), rounding, explanation text |
| `unitConverter` | Convert between units of one kind | kind (length, weight, volume, temperature, cooking, currency-fixed-rates), units shown, default pair |
| `priceEstimator` | Pick an item, size and add-ons → estimated total | data source (a block's items or a collection), add-on list with prices, tax note |
| `quiz` | Questions → score or outcome | questions, answers, scoring or outcome mapping, result texts |
| `comparisonTool` | Pick 2–4 items → side-by-side table | data source, fields to compare |
| `checklist` | Tick items, progress saved in the visitor's browser | items, groups |

## Open questions for later

- Do tools need data from Collections (M5) first? (`priceEstimator` and `comparisonTool` do.)
- Currency rates: fixed in settings, or fetched on a schedule (needs a cron and a provider)?
