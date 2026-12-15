const CENTS_PER_EURO: number = 100;

const euroFormat: Intl.NumberFormat = new Intl.NumberFormat('en-IE', {
  currency: 'EUR',
  style: 'currency',
});

export function formatPrice(priceInCents: number): string {
  return euroFormat.format(priceInCents / CENTS_PER_EURO);
}
