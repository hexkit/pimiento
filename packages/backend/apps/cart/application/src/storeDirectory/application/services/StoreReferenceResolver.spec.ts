import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type StoreEntityRefPersistenceOutputPort } from '../../../storeEntityRefs/application/ports/StoreEntityRefPersistenceOutputPort.js';
import { type StoreDirectoryOutputPort } from '../ports/StoreDirectoryOutputPort.js';
import { StoreReferenceResolver } from './StoreReferenceResolver.js';

interface StoreOwnedFixture {
  name: string;
  storeId: string;
}

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

function buildStoreOwnedFixture(storeId: string): StoreOwnedFixture {
  return { name: 'Standard', storeId };
}

describe(StoreReferenceResolver, () => {
  let storeDirectoryOutputPortMock: Mocked<StoreDirectoryOutputPort>;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;
  let storeReferenceResolver: StoreReferenceResolver;

  beforeAll(() => {
    storeDirectoryOutputPortMock = {
      findExisting: vitest.fn(),
    };
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    storeReferenceResolver = new StoreReferenceResolver(
      storeDirectoryOutputPortMock,
      storeEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.resolve', () => {
    describe('having an item with a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await storeReferenceResolver.resolve(
              [buildStoreOwnedFixture('not-a-uuid')],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find store entity refs', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having two items of a referenced store, one with an uppercase store id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [STORE_ID_FIXTURE],
          );

          result = await storeReferenceResolver.resolve(
            [
              buildStoreOwnedFixture(STORE_ID_FIXTURE.toUpperCase()),
              buildStoreOwnedFixture(STORE_ID_FIXTURE),
            ],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the store entity ref once', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
        });

        it('should not ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should return the items with normalized store ids', () => {
          expect(result).toStrictEqual([
            buildStoreOwnedFixture(STORE_ID_FIXTURE),
            buildStoreOwnedFixture(STORE_ID_FIXTURE),
          ]);
        });
      });
    });

    describe('having an item of an unreferenced store', () => {
      describe('when called, and the store directory has the store', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);

          result = await storeReferenceResolver.resolve(
            [buildStoreOwnedFixture(STORE_ID_FIXTURE)],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith(
            [STORE_ID_FIXTURE],
            DEADLINE_FIXTURE,
          );
        });

        it('should add the store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should return the items', () => {
          expect(result).toStrictEqual([
            buildStoreOwnedFixture(STORE_ID_FIXTURE),
          ]);
        });
      });

      describe('when called, and the store directory does not have the store', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([]);

          try {
            await storeReferenceResolver.resolve(
              [buildStoreOwnedFixture(STORE_ID_FIXTURE)],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });

        it('should not add a store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the store gets a tombstone before the ref is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([]);

          try {
            await storeReferenceResolver.resolve(
              [buildStoreOwnedFixture(STORE_ID_FIXTURE)],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the store directory rejects', () => {
        let directoryErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          directoryErrorFixture = new Error('store directory rejected');

          storeEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          storeDirectoryOutputPortMock.findExisting.mockRejectedValueOnce(
            directoryErrorFixture,
          );

          try {
            await storeReferenceResolver.resolve(
              [buildStoreOwnedFixture(STORE_ID_FIXTURE)],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the directory error', () => {
          expect(thrown).toBe(directoryErrorFixture);
        });
      });
    });
  });
});
