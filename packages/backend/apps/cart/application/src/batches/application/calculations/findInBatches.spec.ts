import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { findInBatches } from './findInBatches.js';

describe(findInBatches, () => {
  let findBatchMock: Mock<(keys: number[]) => Promise<string[]>>;

  beforeAll(() => {
    findBatchMock = vitest.fn(async (keys: number[]): Promise<string[]> =>
      keys.map(String),
    );
  });

  describe.each<[string, number[], number[][]]>([
    ['no keys', [], []],
    ['as many keys as a batch takes', [1, 2], [[1, 2]]],
    ['more keys than a batch takes', [1, 2, 3], [[1, 2], [3]]],
  ])(
    'having %s',
    (_: string, keysFixture: number[], expectedBatches: number[][]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await findInBatches(keysFixture, 2, findBatchMock);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find each batch', () => {
          expect(
            findBatchMock.mock.calls.map(([keys]: [number[]]) => keys),
          ).toStrictEqual(expectedBatches);
        });

        it('should return the items of every batch', () => {
          expect(result).toStrictEqual(keysFixture.map(String));
        });
      });
    },
  );

  describe('having more batches than run at once', () => {
    describe('when called', () => {
      let maximumRunning: number;
      let result: unknown;

      beforeAll(async () => {
        let running: number = 0;
        maximumRunning = 0;

        result = await findInBatches(
          [1, 2, 3, 4, 5, 6],
          1,
          async (keys: number[]): Promise<string[]> => {
            running += 1;
            maximumRunning = Math.max(maximumRunning, running);
            await Promise.resolve();
            running -= 1;

            return keys.map(String);
          },
        );
      });

      it('should find 4 batches at once', () => {
        expect(maximumRunning).toBe(4);
      });

      it('should return the items in the order of the keys', () => {
        expect(result).toStrictEqual(['1', '2', '3', '4', '5', '6']);
      });
    });
  });
});
