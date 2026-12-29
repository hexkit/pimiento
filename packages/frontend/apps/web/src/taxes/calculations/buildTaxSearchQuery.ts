import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';

export function buildTaxSearchQuery({
  ids = [],
  nameLike,
  page,
  pageSize,
}: TaxSearchCriteria): string {
  return new URLSearchParams([
    ...ids.map((id: string): [string, string] => ['ids', id]),
    ...(nameLike === undefined
      ? []
      : [['nameLike', nameLike] satisfies [string, string]]),
    ['page', String(page)],
    ['pageSize', String(pageSize)],
  ]).toString();
}
