import { type TaxCreation, type TaxScope } from '@pimiento/backend-http';

export function buildTaxCreation(
  name: string,
  taxZoneId: string,
  scope: TaxScope,
): TaxCreation {
  return {
    effect: 'charge',
    name,
    place: 'destination',
    rounding: { level: 'line', mode: 'half-up' },
    scope,
    taxZoneId,
  };
}
