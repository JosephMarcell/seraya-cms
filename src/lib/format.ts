const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** 78 → "$78" */
export function formatPrice(value: number): string {
  return usd.format(value);
}
