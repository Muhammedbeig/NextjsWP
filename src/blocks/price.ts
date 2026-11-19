// "$5.47" → 5.47; "$0.70 – $0.80" → 0.7 (the first amount); null when there is none.
export function priceNumber(text: string): number | null {
  const m = /\$\s?(\d+(?:\.\d{1,2})?)/.exec(text);
  return m ? Number(m[1]) : null;
}

export function formatPrice(n: number): string {
  return `$${n.toFixed(2)}`;
}
