import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { CreateManyPriceRegionCommandFixtures } from '../fixtures/CreateManyPriceRegionCommandFixtures.js';
import { PriceRegionCountryFixtures } from '../fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.js';
import { UpdatePriceRegionCommandFixtures } from '../fixtures/UpdatePriceRegionCommandFixtures.js';
import { DeleteManyPriceRegionCommand } from '../models/DeleteManyPriceRegionCommand.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import { type PriceRegionToCreate } from '../models/PriceRegionToCreate.js';
import { type PriceRegionToUpdate } from '../models/PriceRegionToUpdate.js';
import { type UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';
import { PriceRegionManagementInputPort } from './PriceRegionManagementInputPort.js';

describe(PriceRegionManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let priceRegionManagementInputPort: PriceRegionManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    priceRegionManagementInputPort = new PriceRegionManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having price regions', () => {
      let priceRegionsToCreateFixture: PriceRegionToCreate[];

      beforeAll(() => {
        priceRegionsToCreateFixture = [
          {
            countryCodes: [
              PriceRegionCountryFixtures.any.countryCode,
              PriceRegionCountryFixtures.withCountryCodeFr.countryCode,
            ],
            currencyCode: PriceRegionFixtures.any.currencyCode,
            name: PriceRegionFixtures.any.name,
            pricesIncludeTax: undefined,
            storeId: PriceRegionFixtures.any.storeId,
          },
          {
            countryCodes: [],
            currencyCode: PriceRegionFixtures.another.currencyCode,
            name: PriceRegionFixtures.another.name,
            pricesIncludeTax: PriceRegionFixtures.another.pricesIncludeTax,
            storeId: PriceRegionFixtures.another.storeId,
          },
        ];
      });

      describe('when called, and queryBus.send() returns the price regions in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(PriceRegionFixtures.any.id)
            .mockReturnValueOnce(PriceRegionCountryFixtures.any.id)
            .mockReturnValueOnce(
              PriceRegionCountryFixtures.withCountryCodeFr.id,
            )
            .mockReturnValueOnce(PriceRegionFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            PriceRegionFixtures.another,
            PriceRegionFixtures.any,
          ]);

          result = await priceRegionManagementInputPort.createMany(
            priceRegionsToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyPriceRegionCommand, whose prices include taxes unless the store says otherwise', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            CreateManyPriceRegionCommandFixtures.any,
          );
        });

        it('should send a PriceRegionFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new PriceRegionFindQuery({
              filters: {
                ids: [
                  PriceRegionFixtures.any.id,
                  PriceRegionFixtures.another.id,
                ],
              },
            }),
          );
        });

        it('should return the price regions in the requested order', () => {
          expect(result).toStrictEqual([
            PriceRegionFixtures.any,
            PriceRegionFixtures.another,
          ]);
        });
      });

      describe('when called, and queryBus.send() misses a price region', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(PriceRegionFixtures.any.id)
            .mockReturnValueOnce(PriceRegionCountryFixtures.any.id)
            .mockReturnValueOnce(
              PriceRegionCountryFixtures.withCountryCodeFr.id,
            )
            .mockReturnValueOnce(PriceRegionFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            PriceRegionFixtures.another,
          ]);

          result = await priceRegionManagementInputPort.createMany(
            priceRegionsToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the price regions found', () => {
          expect(result).toStrictEqual([PriceRegionFixtures.another]);
        });
      });

      describe('when called, and commandBus.send() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('send rejected');
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await priceRegionManagementInputPort.createMany(
              priceRegionsToCreateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyPriceRegionCommand;
      let result: unknown;

      beforeAll(async () => {
        commandFixture = new DeleteManyPriceRegionCommand({
          ids: [PriceRegionFixtures.any.id],
          storeId: PriceRegionFixtures.any.storeId,
        });

        result =
          await priceRegionManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyPriceRegionCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let priceRegionsFixture: PriceRegion[];
      let queryFixture: PriceRegionFindQuery;
      let result: unknown;

      beforeAll(async () => {
        priceRegionsFixture = [PriceRegionFixtures.any];
        queryFixture = new PriceRegionFindQuery({
          filters: { storeIds: [PriceRegionFixtures.any.storeId] },
          pagination: { page: 1, pageSize: 10 },
        });

        queryBusMock.send.mockResolvedValueOnce(priceRegionsFixture);

        result = await priceRegionManagementInputPort.findMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a PriceRegionFindQuery', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the price regions', () => {
        expect(result).toBe(priceRegionsFixture);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, PriceRegion[], PriceRegion | null]>([
      ['a price region', [PriceRegionFixtures.any], PriceRegionFixtures.any],
      ['no price region', [], null],
    ])(
      'when called, and queryBus.send() returns %s',
      (
        _: string,
        priceRegionsFixture: PriceRegion[],
        expected: PriceRegion | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce(priceRegionsFixture);

          result = await priceRegionManagementInputPort.findOne(
            new PriceRegionFindQuery({
              filters: { ids: [PriceRegionFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });

  describe('.update', () => {
    describe.each<[string, PriceRegionToUpdate, UpdatePriceRegionCommand]>([
      [
        'a currency code and country codes',
        {
          countryCodes: [PriceRegionCountryFixtures.any.countryCode],
          currencyCode: PriceRegionFixtures.any.currencyCode,
          id: PriceRegionFixtures.any.id,
          name: PriceRegionFixtures.any.name,
          pricesIncludeTax: PriceRegionFixtures.any.pricesIncludeTax,
          storeId: PriceRegionFixtures.any.storeId,
        },
        UpdatePriceRegionCommandFixtures.any,
      ],
      [
        'only a currency code',
        {
          countryCodes: undefined,
          currencyCode: PriceRegionFixtures.any.currencyCode,
          id: PriceRegionFixtures.any.id,
          name: undefined,
          pricesIncludeTax: undefined,
          storeId: PriceRegionFixtures.any.storeId,
        },
        UpdatePriceRegionCommandFixtures.withOnlyCurrencyCode,
      ],
    ])(
      'having %s',
      (
        _: string,
        priceRegionToUpdateFixture: PriceRegionToUpdate,
        expectedCommand: UpdatePriceRegionCommand,
      ) => {
        describe('when called, and queryBus.send() returns the price region', () => {
          let result: unknown;

          beforeAll(async () => {
            uuidV4GeneratorMock.generate.mockReturnValue(
              PriceRegionCountryFixtures.any.id,
            );
            queryBusMock.send.mockResolvedValueOnce([PriceRegionFixtures.any]);

            result = await priceRegionManagementInputPort.update(
              priceRegionToUpdateFixture,
            );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should send an UpdatePriceRegionCommand', () => {
            expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
              expectedCommand,
            );
          });

          it('should send a PriceRegionFindQuery', () => {
            expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
              new PriceRegionFindQuery({
                filters: {
                  ids: [PriceRegionFixtures.any.id],
                  storeIds: [PriceRegionFixtures.any.storeId],
                },
              }),
            );
          });

          it('should return the price region', () => {
            expect(result).toStrictEqual(PriceRegionFixtures.any);
          });
        });
      },
    );

    describe('having only a currency code', () => {
      describe('when called, and queryBus.send() returns no price region', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await priceRegionManagementInputPort.update({
              countryCodes: undefined,
              currencyCode: PriceRegionFixtures.any.currencyCode,
              id: PriceRegionFixtures.any.id,
              name: undefined,
              pricesIncludeTax: undefined,
              storeId: PriceRegionFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PriceRegionNotFoundError', () => {
          expect(thrown).toBeInstanceOf(PriceRegionNotFoundError);
        });
      });
    });
  });
});
