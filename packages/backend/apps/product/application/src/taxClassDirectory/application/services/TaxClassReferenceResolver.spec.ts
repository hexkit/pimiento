import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { TaxClassNotFoundError } from '../../../taxClassEntityRefs/application/models/TaxClassNotFoundError.js';
import { type TaxClassEntityRefPersistenceOutputPort } from '../../../taxClassEntityRefs/application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import { type TaxClassDirectoryOutputPort } from '../ports/TaxClassDirectoryOutputPort.js';
import { TaxClassReferenceResolver } from './TaxClassReferenceResolver.js';

const TAX_CLASS_ID_FIXTURE: string = '5f000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(TaxClassReferenceResolver, () => {
  let taxClassDirectoryOutputPortMock: Mocked<TaxClassDirectoryOutputPort>;
  let taxClassEntityRefPersistenceOutputPortMock: Mocked<TaxClassEntityRefPersistenceOutputPort>;
  let taxClassReferenceResolver: TaxClassReferenceResolver;

  beforeAll(() => {
    taxClassDirectoryOutputPortMock = { findExisting: vitest.fn() };
    taxClassEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    taxClassReferenceResolver = new TaxClassReferenceResolver(
      taxClassDirectoryOutputPortMock,
      taxClassEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.resolve', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await taxClassReferenceResolver.resolve(STORE_ID_FIXTURE, []);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not ask the tax class directory', () => {
          expect(
            taxClassDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxClassReferenceResolver.resolve(STORE_ID_FIXTURE, [
              'not-a-uuid',
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not ask the tax class directory', () => {
          expect(
            taxClassDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxClassNotFoundError', () => {
          expect(TaxClassNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an uppercase id', () => {
      describe('when called, and the store has the tax class', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            TAX_CLASS_ID_FIXTURE,
          ]);
          taxClassEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            TAX_CLASS_ID_FIXTURE,
          ]);

          result = await taxClassReferenceResolver.resolve(STORE_ID_FIXTURE, [
            TAX_CLASS_ID_FIXTURE.toUpperCase(),
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the tax class directory for the tax class of the store', () => {
          expect(
            taxClassDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith(STORE_ID_FIXTURE, [
            TAX_CLASS_ID_FIXTURE,
          ]);
        });

        it('should add the reference', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([TAX_CLASS_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have the tax class', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxClassDirectoryOutputPortMock.findExisting.mockResolvedValueOnce(
            [],
          );

          try {
            await taxClassReferenceResolver.resolve(STORE_ID_FIXTURE, [
              TAX_CLASS_ID_FIXTURE.toUpperCase(),
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not add the reference', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxClassNotFoundError', () => {
          expect(TaxClassNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the tax class gets a tombstone before the reference is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxClassDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            TAX_CLASS_ID_FIXTURE,
          ]);
          taxClassEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce(
            [],
          );

          try {
            await taxClassReferenceResolver.resolve(STORE_ID_FIXTURE, [
              TAX_CLASS_ID_FIXTURE.toUpperCase(),
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxClassNotFoundError', () => {
          expect(TaxClassNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
