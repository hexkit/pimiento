import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/cache'), () => ({ revalidatePath: vitest.fn() }));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/cartHttpApi.ts'), () => ({
  changeCartCountry: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartChangeFailureCode } from '../models/CartChangeFailureCode.ts';
import { changeCartCountry as changeCartCountryInHttpApi } from '../server/cartHttpApi.ts';
import { changeCartCountry } from './changeCartCountry.ts';

function buildFormData(fields: Record<string, string>): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries({
    cartId: CartFixtures.any.id,
    countryCode: 'ES',
    ...fields,
  })) {
    formData.set(name, value);
  }

  return formData;
}

describe(changeCartCountry, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe('having a cart with a shipping address, and no confirmation', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await changeCartCountry(
          { failureCode: undefined },
          buildFormData({ hasShippingAddress: 'true' }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should change nothing', () => {
        expect(changeCartCountryInHttpApi).not.toHaveBeenCalled();
      });

      it('should ask for the confirmation', () => {
        expect(result).toStrictEqual({
          failureCode: 'address-removal-not-confirmed',
        });
      });
    });
  });

  describe.each<[string, Record<string, string>, boolean]>([
    [
      'a cart with a shipping address, and a confirmation',
      { hasShippingAddress: 'true', isAddressRemovalConfirmed: 'true' },
      true,
    ],
    [
      'a cart without a shipping address',
      { hasShippingAddress: 'false' },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: Record<string, string>,
      expectedIsShippingAddressRemoved: boolean,
    ) => {
      describe.each<
        [string, HttpApiResult<undefined>, CartChangeFailureCode | undefined]
      >([
        ['a success', HttpApiResultFixtures.withNoValue, undefined],
        [
          'a failure',
          { code: 'cart-country-mismatch', isSuccess: false },
          'cart-country-mismatch',
        ],
      ])(
        'when called, and the API answers %s',
        (
          _outcome: string,
          resultFixture: HttpApiResult<undefined>,
          expectedFailureCode: CartChangeFailureCode | undefined,
        ) => {
          let result: unknown;

          beforeAll(async () => {
            (changeCartCountryInHttpApi as Mock).mockResolvedValueOnce(
              resultFixture,
            );

            result = await changeCartCountry(
              { failureCode: undefined },
              buildFormData(fieldsFixture),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should change the country, and remove the address if there is one', () => {
            expect(changeCartCountryInHttpApi).toHaveBeenCalledExactlyOnceWith(
              SessionFixtures.any.accessToken,
              CartFixtures.any.id,
              'ES',
              expectedIsShippingAddressRemoved,
            );
          });

          it('should return to the cart page after a sign-in', () => {
            expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
              expect.any(Function),
              '/cart',
            );
          });

          it('should render the cart page again', () => {
            expect(revalidatePath).toHaveBeenCalledExactlyOnceWith('/cart');
          });

          it('should return the failure, if any', () => {
            expect(result).toStrictEqual({ failureCode: expectedFailureCode });
          });
        },
      );
    },
  );
});
