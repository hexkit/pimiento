import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StoreFixtures } from '../../../stores/application/fixtures/StoreFixtures.js';
import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import { type StorePersistenceOutputPort } from '../../../stores/application/ports/StorePersistenceOutputPort.js';
import { ExistingStoreIdResolver } from './ExistingStoreIdResolver.js';

describe(ExistingStoreIdResolver, () => {
  let existingStoreIdResolver: ExistingStoreIdResolver;
  let storePersistenceOutputPortMock: Mocked<StorePersistenceOutputPort>;

  beforeAll(() => {
    storePersistenceOutputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findByIds: vitest.fn(),
      search: vitest.fn(),
      update: vitest.fn(),
    };

    existingStoreIdResolver = new ExistingStoreIdResolver(
      storePersistenceOutputPortMock,
    );
  });

  describe('.resolve', () => {
    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await existingStoreIdResolver.resolve('not-a-uuid');
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storePersistenceOutputPort.findByIds()', () => {
          expect(
            storePersistenceOutputPortMock.findByIds,
          ).not.toHaveBeenCalled();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a store id in uppercase', () => {
      describe('when called, and the store exists', () => {
        let result: unknown;

        beforeAll(async () => {
          storePersistenceOutputPortMock.findByIds.mockResolvedValueOnce([
            StoreFixtures.any,
          ]);

          result = await existingStoreIdResolver.resolve(
            StoreFixtures.any.id.toUpperCase(),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storePersistenceOutputPort.findByIds() with the lowercase id', () => {
          expect(
            storePersistenceOutputPortMock.findByIds,
          ).toHaveBeenCalledExactlyOnceWith([StoreFixtures.any.id]);
        });

        it('should return the lowercase id', () => {
          expect(result).toBe(StoreFixtures.any.id);
        });
      });

      describe('when called, and no store has it', () => {
        let thrown: unknown;

        beforeAll(async () => {
          storePersistenceOutputPortMock.findByIds.mockResolvedValueOnce([]);

          try {
            await existingStoreIdResolver.resolve(StoreFixtures.any.id);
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
