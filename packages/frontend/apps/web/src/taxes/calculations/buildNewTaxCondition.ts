import { type Currency, type TaxCondition } from '@pimiento/backend-http';

export function buildNewTaxCondition(
  type: TaxCondition['type'],
  currencies: readonly Currency[],
): TaxCondition {
  switch (type) {
    case 'attribute':
      return {
        key: '',
        subject: 'line',
        test: { isPresent: true, type: 'presence' },
        type,
      };
    case 'buyer-kind':
      return { buyerKind: 'business', type };
    case 'order-amount':
      return {
        currencyCode: currencies[0]?.code ?? '',
        range: { from: null, to: null },
        type,
      };
    case 'place':
      return {
        isNegated: false,
        place: 'destination',
        taxZoneIds: [],
        type,
      };
    case 'same-place':
      return {
        firstPlace: 'seller',
        isNegated: false,
        level: 'country',
        secondPlace: 'destination',
        type,
      };
    case 'supply-kind':
      return { supplyKinds: [], type };
  }
}
