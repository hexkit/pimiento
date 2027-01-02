import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Currency,
  type TaxLine,
} from '@pimiento/backend-cart-application';
import { type CartTaxLine } from '@pimiento/backend-cart-grpc';

import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { buildCartTaxLineMessage } from './buildCartTaxLineMessage.js';
import { buildCartTaxMessage } from './buildCartTaxMessage.js';

const CURRENCY_FIXTURE: Currency = { code: 'eur', decimalDigits: 2 };

describe(buildCartTaxLineMessage, () => {
  describe.each<[string, TaxLine, CartTaxLine['subject']]>([
    [
      'an item',
      ResolvedCartFixtures.anyItemTaxLine,
      {
        $case: 'cartItemId',
        cartItemId: '00000004-0000-4000-8000-000000000000',
      },
    ],
    [
      'a shipping method',
      ResolvedCartFixtures.anyShippingMethodTaxLine,
      {
        $case: 'cartShippingMethodId',
        cartShippingMethodId: '00000007-0000-4000-8000-000000000000',
      },
    ],
    [
      'the whole order',
      { ...ResolvedCartFixtures.anyItemTaxLine, itemId: null },
      undefined,
    ],
  ])(
    'having a tax of %s',
    (
      _: string,
      taxLineFixture: TaxLine,
      expectedSubject: CartTaxLine['subject'],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCartTaxLineMessage(taxLineFixture, CURRENCY_FIXTURE);
        });

        it('should return the message', () => {
          expect(result).toStrictEqual({
            subject: expectedSubject,
            tax: buildCartTaxMessage(taxLineFixture, CURRENCY_FIXTURE),
            taxRuleId: '00000011-0000-4000-8000-000000000000',
          });
        });
      });
    },
  );
});
