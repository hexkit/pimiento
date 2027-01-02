import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./addPendingCartItems.ts'), () => ({
  addPendingCartItems: vitest.fn(),
}));
vitest.mock(import('./pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
}));

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { addPendingCartItems } from './addPendingCartItems.ts';
import { readPendingCartItemsCookie } from './pendingCartItemsCookie.ts';
import { settlePendingCartItems } from './settlePendingCartItems.ts';

const RETURN_PATH_FIXTURE: string = '/cart?addition=item-no-longer-waiting';

describe(settlePendingCartItems, () => {
  describe('when called, and no item waits', () => {
    let result: unknown;

    beforeAll(async () => {
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([]);

      result = await settlePendingCartItems(
        SessionFixtures.any.accessToken,
        RETURN_PATH_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should add nothing', () => {
      expect(addPendingCartItems).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });

  describe.each<[string, HttpApiResult<string>, string | undefined]>([
    ['the page to show', { isSuccess: true, value: '/cart' }, '/cart'],
    [
      'a failure',
      { code: 'authentication-required', isSuccess: false },
      undefined,
    ],
  ])(
    'when called, and items wait, and addPendingCartItems() resolves %s',
    (
      _: string,
      resultFixture: HttpApiResult<string>,
      expectedResult: string | undefined,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([
          CartFixtures.anyPendingItem,
          CartFixtures.anotherPendingItem,
        ]);
        (addPendingCartItems as Mock).mockResolvedValueOnce(resultFixture);

        result = await settlePendingCartItems(
          SessionFixtures.any.accessToken,
          RETURN_PATH_FIXTURE,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should add them without an agreement to change the country, and with what the page to return to says', () => {
        expect(addPendingCartItems).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
          'none',
          ['item-no-longer-waiting'],
        );
      });

      it('should return the page, if there is one', () => {
        expect(result).toBe(expectedResult);
      });
    },
  );
});
