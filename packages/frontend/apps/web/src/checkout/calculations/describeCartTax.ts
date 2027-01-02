import { type CartTax } from '@pimiento/backend-http';

import { describeTaxPercentage } from '../../taxes/calculations/describeTaxPercentage.ts';

export function describeCartTax(tax: CartTax): string {
  const name: string =
    tax.rate === null
      ? tax.name
      : `${tax.name} ${describeTaxPercentage(tax.rate)}`;

  if (tax.effect === 'withhold') {
    return `Less ${name}`;
  }

  return `${tax.isIncluded ? 'Includes' : 'Plus'} ${name}`;
}
