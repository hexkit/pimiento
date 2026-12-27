import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type StoreEntityRefPersistenceOutputPort } from '../../../storeEntityRefs/application/ports/StoreEntityRefPersistenceOutputPort.js';
import { type StoreDirectoryOutputPort } from '../ports/StoreDirectoryOutputPort.js';
import { StoreReferenceResolver } from './StoreReferenceResolver.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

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
    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await storeReferenceResolver.resolve('not-a-uuid');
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
            storeEntityRefPersistenceOutputPortMock.findOne,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an uppercase store id', () => {
      describe('when called, and the store is referenced', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            STORE_ID_FIXTURE,
          );

          result = await storeReferenceResolver.resolve(
            STORE_ID_FIXTURE.toUpperCase(),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [STORE_ID_FIXTURE] },
          });
        });

        it('should not ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should return the normalized store id', () => {
          expect(result).toBe(STORE_ID_FIXTURE);
        });
      });
    });

    describe('having a store id', () => {
      describe('when called, and the store is not referenced and the store directory has it', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);

          result = await storeReferenceResolver.resolve(STORE_ID_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the store directory', () => {
          expect(
            storeDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should add the store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should return the store id', () => {
          expect(result).toBe(STORE_ID_FIXTURE);
        });
      });

      describe('when called, and the store directory does not have the store', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([]);

          try {
            await storeReferenceResolver.resolve(STORE_ID_FIXTURE);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not add a store entity ref', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the store was removed meanwhile', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          storeDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([]);

          try {
            await storeReferenceResolver.resolve(STORE_ID_FIXTURE);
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
    });
  });
});
