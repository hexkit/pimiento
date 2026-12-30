import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { SnapshotVersionPrismaAdapter } from './SnapshotVersionPrismaAdapter.js';

describe(SnapshotVersionPrismaAdapter, () => {
  let queryRawMock: ReturnType<typeof vitest.fn>;
  let adapter: SnapshotVersionPrismaAdapter;

  beforeAll(() => {
    queryRawMock = vitest.fn();
    adapter = new SnapshotVersionPrismaAdapter({
      $queryRaw: queryRawMock,
    } as unknown as PrismaClient);
  });

  describe('.take', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryRawMock.mockResolvedValueOnce([{ epochMicroseconds: 7n }]);

        result = await adapter.take();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the microseconds of the database clock', () => {
        expect(result).toBe(7);
      });
    });

    describe('when called, and the query fails', () => {
      let errorFixture: Error;

      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('rejected');
        queryRawMock.mockRejectedValueOnce(errorFixture);

        try {
          await adapter.take();
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
