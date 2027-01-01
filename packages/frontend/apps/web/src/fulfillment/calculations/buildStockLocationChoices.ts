import { type StockLocation } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';

export function buildStockLocationChoices(
  stockLocations: readonly StockLocation[],
): SelectChoice[] {
  return stockLocations.map(
    ({ address, id, name }: StockLocation): SelectChoice => ({
      label: `${name} · ${address.address1}`,
      value: id,
    }),
  );
}
