import {
  type Currency,
  type TaxLine,
} from '@pimiento/backend-cart-application';
import { type CartTaxLine as CartTaxLineMessage } from '@pimiento/backend-cart-grpc';

import { buildCartTaxMessage } from './buildCartTaxMessage.js';

function buildSubjectMessage(taxLine: TaxLine): CartTaxLineMessage['subject'] {
  if (taxLine.itemId !== null) {
    return { $case: 'cartItemId', cartItemId: taxLine.itemId };
  }

  return taxLine.shippingMethodId === null
    ? undefined
    : {
        $case: 'cartShippingMethodId',
        cartShippingMethodId: taxLine.shippingMethodId,
      };
}

export function buildCartTaxLineMessage(
  taxLine: TaxLine,
  currency: Currency | null,
): CartTaxLineMessage {
  return {
    subject: buildSubjectMessage(taxLine),
    tax: buildCartTaxMessage(taxLine, currency),
    taxRuleId: taxLine.taxRuleId,
  };
}
