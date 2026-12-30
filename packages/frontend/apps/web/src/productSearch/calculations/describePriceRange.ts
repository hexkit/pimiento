import { type SearchCriteria } from '../models/SearchCriteria.ts';

export function describePriceRange({
  currencyCode,
  maximumPrice,
  minimumPrice,
}: SearchCriteria): string | undefined {
  const currency: string = currencyCode.toUpperCase();

  if (minimumPrice !== '' && maximumPrice !== '') {
    return `${minimumPrice} to ${maximumPrice} ${currency}`;
  }

  if (minimumPrice !== '') {
    return `From ${minimumPrice} ${currency}`;
  }

  if (maximumPrice !== '') {
    return `Up to ${maximumPrice} ${currency}`;
  }

  return undefined;
}
