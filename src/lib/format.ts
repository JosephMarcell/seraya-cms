const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** 1250000 → "Rp 1.250.000" */
export function formatPrice(value: number): string {
  return idr.format(value).replace(/\u00a0/g, " ");
}
