import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../countries/server/listStoreCountries.ts'), () => ({
  listStoreCountries: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('./cartHttpApi.ts'), () => ({ listOpenCarts: vitest.fn() }));

import { type Cart } from '@pimiento/backend-http';

import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { listOpenCarts } from './cartHttpApi.ts';
import { getOpenCarts } from './getOpenCarts.ts';

const CARTS_IN_A_PAGE: number = 10;
const RETURN_PATH_FIXTURE: string = '/cart?addition=item-no-longer-waiting';

function arrangeCarts(carts: Cart[]): void {
  (listOpenCarts as Mock).mockResolvedValueOnce({
    isSuccess: true,
    value: { ...CartFixtures.anyPage, items: carts },
  });
}

describe(getOpenCarts, () => {
  beforeAll(() => {
    (runWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe('when called, and the countries of a store can be read', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeCarts([CartFixtures.any]);
      (listStoreCountries as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreCountryFixtures.anyList,
      });

      result = await getOpenCarts(1, RETURN_PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return to the address of the page after a sign-in', () => {
      expect(runWithSessionToken).toHaveBeenCalledExactlyOnceWith(
        expect.any(Function),
        RETURN_PATH_FIXTURE,
      );
    });

    it('should ask for the page', () => {
      expect(listOpenCarts).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        1,
      );
    });

    it('should return the carts with the countries of their stores', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          carts: [CartFixtures.anyOpenCart],
          hasNextPage: false,
          page: 1,
        },
      });
    });
  });

  describe('when called, and the countries of a store cannot be read', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeCarts([CartFixtures.any]);
      (listStoreCountries as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await getOpenCarts(1, RETURN_PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the cart without them', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          carts: [{ ...CartFixtures.anyOpenCart, storeCountries: undefined }],
          hasNextPage: false,
          page: 1,
        },
      });
    });
  });

  describe('when called, and every store of a full page is gone', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeCarts(
        Array.from(
          { length: CARTS_IN_A_PAGE },
          (): Cart => CartFixtures.withStoreGone,
        ),
      );

      result = await getOpenCarts(2, RETURN_PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not ask for the countries of those stores', () => {
      expect(listStoreCountries).not.toHaveBeenCalled();
    });

    it('should leave the carts out, and return that there is a next page', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: { carts: [], hasNextPage: true, page: 2 },
      });
    });
  });

  describe('when called, and the carts cannot be read', () => {
    let result: unknown;

    beforeAll(async () => {
      (listOpenCarts as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await getOpenCarts(1, RETURN_PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});
