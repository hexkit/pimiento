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
vitest.mock(import('../server/storeDelivery.ts'), () => ({
  storeDelivery: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { storeDelivery } from '../server/storeDelivery.ts';
import { chooseDelivery } from './chooseDelivery.ts';

const CHECKOUT_HREF_FIXTURE: string = `/cart/${CartFixtures.any.id}/checkout`;
const CHAIR_PROFILE_ID: string =
  CheckoutFixtures.chairShippingOption.shippingProfileId;
const SHIRT_PROFILE_ID: string =
  CheckoutFixtures.standardShippingOption.shippingProfileId;

function buildFormData(
  chosenOptionIds: Readonly<Record<string, string>>,
): FormData {
  const formData: FormData = new FormData();

  formData.set('cartId', CartFixtures.any.id);
  formData.append('shippingProfileId', SHIRT_PROFILE_ID);
  formData.append('shippingProfileId', CHAIR_PROFILE_ID);

  for (const [profileId, optionId] of Object.entries(chosenOptionIds)) {
    formData.set(`shippingOptionId.${profileId}`, optionId);
  }

  return formData;
}

const BOTH_CHOICES_FIXTURE: Readonly<Record<string, string>> = {
  [CHAIR_PROFILE_ID]: CheckoutFixtures.chairShippingOption.id,
  [SHIRT_PROFILE_ID]: CheckoutFixtures.standardShippingOption.id,
};

describe(chooseDelivery, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe('having a group without a choice', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await chooseDelivery(
          initialCheckoutFormState,
          buildFormData({
            [SHIRT_PROFILE_ID]: CheckoutFixtures.standardShippingOption.id,
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should store nothing, and ask for the choice', () => {
        expect(storeDelivery).not.toHaveBeenCalled();
        expect(result).toStrictEqual({
          failureCode: 'shipping-option-missing',
        });
      });
    });
  });

  describe('having a choice for each group', () => {
    describe('when called, and storeDelivery() resolves a success', () => {
      let result: unknown;

      beforeAll(async () => {
        (storeDelivery as Mock).mockResolvedValueOnce(
          HttpApiResultFixtures.withNoValue,
        );

        try {
          await chooseDelivery(
            initialCheckoutFormState,
            buildFormData(BOTH_CHOICES_FIXTURE),
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should store them in the order of the groups', () => {
        expect(storeDelivery).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          CartFixtures.any.id,
          [
            CheckoutFixtures.standardShippingOption.id,
            CheckoutFixtures.chairShippingOption.id,
          ],
        );
      });

      it('should return to the checkout after a sign-in', () => {
        expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
          CHECKOUT_HREF_FIXTURE,
        );
      });

      it('should open the next section', () => {
        expect(redirect).toHaveBeenCalledExactlyOnceWith(CHECKOUT_HREF_FIXTURE);
        expect(result).toStrictEqual(new Error('NEXT_REDIRECT'));
      });
    });

    describe('when called, and storeDelivery() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (storeDelivery as Mock).mockResolvedValueOnce({
          code: 'shipping-option-not-available',
          isSuccess: false,
        });

        result = await chooseDelivery(
          initialCheckoutFormState,
          buildFormData(BOTH_CHOICES_FIXTURE),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should stay, and render what was stored', () => {
        expect(redirect).not.toHaveBeenCalled();
        expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
          CHECKOUT_HREF_FIXTURE,
        );
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'shipping-option-not-available',
        });
      });
    });
  });
});
