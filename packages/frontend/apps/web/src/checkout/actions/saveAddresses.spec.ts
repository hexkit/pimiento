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
vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn<() => never>(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/checkoutHttpApi.ts'), () => ({
  updateAddresses: vitest.fn(),
}));

import { type CartAddress } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type CheckoutFailureCode } from '../models/CheckoutFailureCode.ts';
import { updateAddresses } from '../server/checkoutHttpApi.ts';
import { saveAddresses } from './saveAddresses.ts';

const CHECKOUT_HREF_FIXTURE: string = `/cart/${CartFixtures.any.id}/checkout`;
const REDIRECT_ERROR_FIXTURE: Error = new Error('NEXT_REDIRECT');

function buildFields(
  kind: string,
  address: CartAddress,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(address).map(
      ([field, value]: [string, string | null]): [string, string] => [
        `${kind}.${field}`,
        value ?? '',
      ],
    ),
  );
}

function buildFormData(fields: Readonly<Record<string, string>>): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries({
    cartId: CartFixtures.any.id,
    ...fields,
  })) {
    formData.set(name, value);
  }

  return formData;
}

const SHIPPING_FIELDS_FIXTURE: Readonly<Record<string, string>> = buildFields(
  'shipping',
  CheckoutFixtures.bilbaoAddress,
);
const SAME_ADDRESS_FIELDS_FIXTURE: Readonly<Record<string, string>> = {
  ...SHIPPING_FIELDS_FIXTURE,
  isBilledToShippingAddress: 'true',
};

describe(saveAddresses, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe.each<
    [string, Readonly<Record<string, string>>, CheckoutFailureCode]
  >([
    [
      'a shipping address without a region',
      { ...SAME_ADDRESS_FIELDS_FIXTURE, 'shipping.provinceCode': '' },
      'shipping-region-missing',
    ],
    [
      'a shipping address without a postal code',
      { ...SAME_ADDRESS_FIELDS_FIXTURE, 'shipping.postalCode': '' },
      'shipping-postal-code-missing',
    ],
    [
      'another billing address without a country',
      SHIPPING_FIELDS_FIXTURE,
      'billing-country-missing',
    ],
    [
      'another billing address without a region',
      {
        ...SHIPPING_FIELDS_FIXTURE,
        ...buildFields('billing', {
          ...CheckoutFixtures.bilbaoAddress,
          provinceCode: null,
        }),
      },
      'billing-region-missing',
    ],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: Readonly<Record<string, string>>,
      expectedFailureCode: CheckoutFailureCode,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await saveAddresses(
            initialCheckoutFormState,
            buildFormData(fieldsFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should store nothing', () => {
          expect(updateAddresses).not.toHaveBeenCalled();
        });

        it('should return what is missing', () => {
          expect(result).toStrictEqual({ failureCode: expectedFailureCode });
        });
      });
    },
  );

  describe.each<
    [string, Readonly<Record<string, string>>, CartAddress, CartAddress | null]
  >([
    [
      'one address',
      SAME_ADDRESS_FIELDS_FIXTURE,
      CheckoutFixtures.bilbaoAddress,
      null,
    ],
    [
      'an address that has no postal code',
      {
        ...SAME_ADDRESS_FIELDS_FIXTURE,
        'shipping.hasNoPostalCode': 'true',
        'shipping.postalCode': '',
      },
      { ...CheckoutFixtures.bilbaoAddress, postalCode: null },
      null,
    ],
    [
      'two addresses',
      {
        ...SHIPPING_FIELDS_FIXTURE,
        ...buildFields('billing', CheckoutFixtures.parisAddress),
      },
      CheckoutFixtures.bilbaoAddress,
      CheckoutFixtures.parisAddress,
    ],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: Readonly<Record<string, string>>,
      expectedShippingAddress: CartAddress,
      expectedBillingAddress: CartAddress | null,
    ) => {
      describe('when called, and the API answers a success', () => {
        let result: unknown;

        beforeAll(async () => {
          (updateAddresses as Mock).mockResolvedValueOnce(
            HttpApiResultFixtures.withNoValue,
          );

          try {
            await saveAddresses(
              initialCheckoutFormState,
              buildFormData(fieldsFixture),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should store the addresses', () => {
          expect(updateAddresses).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            CartFixtures.any.id,
            expectedShippingAddress,
            expectedBillingAddress,
          );
        });

        it('should return to the checkout after a sign-in', () => {
          expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
            expect.any(Function),
            CHECKOUT_HREF_FIXTURE,
          );
        });

        it('should open the next section, and render both pages again', () => {
          expect(redirect).toHaveBeenCalledExactlyOnceWith(
            CHECKOUT_HREF_FIXTURE,
          );
          expect(result).toStrictEqual(REDIRECT_ERROR_FIXTURE);
          expect((revalidatePath as Mock).mock.calls).toStrictEqual([
            ['/cart'],
            [CHECKOUT_HREF_FIXTURE],
          ]);
        });
      });
    },
  );

  describe('when called, and the API answers a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (updateAddresses as Mock).mockResolvedValueOnce({
        code: 'cart-country-mismatch',
        isSuccess: false,
      });

      result = await saveAddresses(
        initialCheckoutFormState,
        buildFormData(SAME_ADDRESS_FIELDS_FIXTURE),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should stay, and render the cart as it is now', () => {
      expect(redirect).not.toHaveBeenCalled();
      expect(revalidatePath).toHaveBeenCalledWith(CHECKOUT_HREF_FIXTURE);
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({ failureCode: 'cart-country-mismatch' });
    });
  });
});
