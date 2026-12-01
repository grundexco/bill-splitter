export type SplitResult = {
  billCents: number;
  tipCents: number;
  totalCents: number;
  /** Each person's share. Shares differ by at most one cent and add up to the total exactly. */
  shares: number[];
};

/** Turns user input like "84.50" or "$1,200" into whole cents, or null if it isn't a valid amount. */
export function parseCents(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (cleaned === "" || !/^\d*\.?\d{0,2}$/.test(cleaned) || cleaned === ".") return null;
  return Math.round(Number(cleaned) * 100);
}

export function splitBill(billCents: number, tipPercent: number, people: number): SplitResult {
  const tipCents = Math.round((billCents * tipPercent) / 100);
  const totalCents = billCents + tipCents;

  // Give everyone the rounded-down share, then hand the leftover cents
  // to the first few people so nothing is lost or invented by rounding.
  const base = Math.floor(totalCents / people);
  const leftover = totalCents - base * people;
  const shares = Array.from({ length: people }, (_, i) => base + (i < leftover ? 1 : 0));

  return { billCents, tipCents, totalCents, shares };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}
