import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { CreateManyPriceRegionCommandFixtures } from '../fixtures/CreateManyPriceRegionCommandFixtures.js';
import { CreateManyPriceRegionCommand } from '../models/CreateManyPriceRegionCommand.js';
import { type CreatePriceRegionCommand } from '../models/CreatePriceRegionCommand.js';
import { PriceRegionInvalidError } from '../models/PriceRegionInvalidError.js';
import { type PriceRegionPersistenceOutputPort } from '../ports/PriceRegionPersistenceOutputPort.js';
import { CreateManyPriceRegionCommandHandler } from './CreateManyPriceRegionCommandHandler.js';

describe(CreateManyPriceRegionCommandHandler, () => {
  let priceRegionPersistenceOutputPortMock: Mocked<PriceRegionPersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyPriceRegionCommandHandler: CreateManyPriceRegionCommandHandler;

  beforeAll(() => {
    priceRegionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();

    createManyPriceRegionCommandHandler =
      new CreateManyPriceRegionCommandHandler(
        priceRegionPersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no price regions', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyPriceRegionCommandHandler.handle(
            CreateManyPriceRegionCommandFixtures.withNoPriceRegions,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call priceRegionPersistenceOutputPort.createMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, CreateManyPriceRegionCommand]>([
      [
        'a country code that is not assigned',
        CreateManyPriceRegionCommandFixtures.withCountryCodeUnassigned,
      ],
      [
        'an uppercase currency code',
        CreateManyPriceRegionCommandFixtures.withCurrencyCodeUppercase,
      ],
    ])(
      'having a price region with %s',
      (_: string, commandFixture: CreateManyPriceRegionCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await createManyPriceRegionCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a PriceRegionInvalidError', () => {
            expect(PriceRegionInvalidError.is(thrown)).toBe(true);
          });

          it('should not call storeReferenceResolver.resolve()', () => {
            expect(resolveMock).not.toHaveBeenCalled();
          });

          it('should not call priceRegionPersistenceOutputPort.createMany()', () => {
            expect(
              priceRegionPersistenceOutputPortMock.createMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a price region', () => {
      let commandFixture: CreateManyPriceRegionCommand;

      beforeAll(() => {
        commandFixture =
          CreateManyPriceRegionCommandFixtures.withStoreIdUppercase;
      });

      describe('when called', () => {
        let resolvedFixture: CreatePriceRegionCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [
            ...CreateManyPriceRegionCommandFixtures.any.priceRegions,
          ];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyPriceRegionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.priceRegions,
          );
        });

        it('should call priceRegionPersistenceOutputPort.createMany() with the resolved price regions', () => {
          expect(
            priceRegionPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyPriceRegionCommand(resolvedFixture),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeReferenceResolver.resolve() rejects', () => {
        let errorFixture: StoreNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreNotFoundError();

          resolveMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyPriceRegionCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the resolver error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call priceRegionPersistenceOutputPort.createMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
