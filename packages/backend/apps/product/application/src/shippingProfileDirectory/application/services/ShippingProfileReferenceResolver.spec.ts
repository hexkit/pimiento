import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ShippingProfileNotFoundError } from '../../../shippingProfileEntityRefs/application/models/ShippingProfileNotFoundError.js';
import { type ShippingProfileEntityRefPersistenceOutputPort } from '../../../shippingProfileEntityRefs/application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { type ShippingProfileDirectoryOutputPort } from '../ports/ShippingProfileDirectoryOutputPort.js';
import { ShippingProfileReferenceResolver } from './ShippingProfileReferenceResolver.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '5f000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(ShippingProfileReferenceResolver, () => {
  let shippingProfileDirectoryOutputPortMock: Mocked<ShippingProfileDirectoryOutputPort>;
  let shippingProfileEntityRefPersistenceOutputPortMock: Mocked<ShippingProfileEntityRefPersistenceOutputPort>;
  let shippingProfileReferenceResolver: ShippingProfileReferenceResolver;

  beforeAll(() => {
    shippingProfileDirectoryOutputPortMock = { findExisting: vitest.fn() };
    shippingProfileEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    shippingProfileReferenceResolver = new ShippingProfileReferenceResolver(
      shippingProfileDirectoryOutputPortMock,
      shippingProfileEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.resolve', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingProfileReferenceResolver.resolve(STORE_ID_FIXTURE, []);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not ask the shipping profile directory', () => {
          expect(
            shippingProfileDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await shippingProfileReferenceResolver.resolve(STORE_ID_FIXTURE, [
              'not-a-uuid',
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not ask the shipping profile directory', () => {
          expect(
            shippingProfileDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an uppercase id', () => {
      describe('when called, and the store has the shipping profile', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileDirectoryOutputPortMock.findExisting.mockResolvedValueOnce(
            [SHIPPING_PROFILE_ID_FIXTURE],
          );
          shippingProfileEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce(
            [SHIPPING_PROFILE_ID_FIXTURE],
          );

          result = await shippingProfileReferenceResolver.resolve(
            STORE_ID_FIXTURE,
            [SHIPPING_PROFILE_ID_FIXTURE.toUpperCase()],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the shipping profile directory for the shipping profile of the store', () => {
          expect(
            shippingProfileDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith(STORE_ID_FIXTURE, [
            SHIPPING_PROFILE_ID_FIXTURE,
          ]);
        });

        it('should add the reference', () => {
          expect(
            shippingProfileEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([SHIPPING_PROFILE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have the shipping profile', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingProfileDirectoryOutputPortMock.findExisting.mockResolvedValueOnce(
            [],
          );

          try {
            await shippingProfileReferenceResolver.resolve(STORE_ID_FIXTURE, [
              SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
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
            shippingProfileEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the shipping profile gets a tombstone before the reference is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingProfileDirectoryOutputPortMock.findExisting.mockResolvedValueOnce(
            [SHIPPING_PROFILE_ID_FIXTURE],
          );
          shippingProfileEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce(
            [],
          );

          try {
            await shippingProfileReferenceResolver.resolve(STORE_ID_FIXTURE, [
              SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
