import { type CartIssue } from '@pimiento/backend-http';

import { findCountryName } from '../../common/calculations/findCountryName.ts';

/** Answers nothing for an issue that the cart page cannot fix. */
export function describeCartIssue(
  issue: CartIssue,
  countryCode: string,
): string | undefined {
  switch (issue) {
    case 'amount-too-large':
      return 'The sum of this cart is too large. Lower a quantity.';
    case 'country-not-served':
      return `This store no longer delivers to ${findCountryName(countryCode)}. Change the country of the cart.`;
    case 'no-items':
      return 'This cart is empty.';
    case 'address-incomplete':
    case 'shipping-address-missing':
    case 'taxes-unknown':
      return undefined;
  }
}
