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
import { CreateManyPriceSetCommandFixtures } from '../fixtures/CreateManyPriceSetCommandFixtures.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { PriceSetFixtures } from '../fixtures/PriceSetFixtures.js';
import { UpdatePriceSetCommandFixtures } from '../fixtures/UpdatePriceSetCommandFixtures.js';
import { DeleteManyPriceSetCommand } from '../models/DeleteManyPriceSetCommand.js';
import { PriceSetFindQuery } from '../models/PriceSetFindQuery.js';
import { PriceSetNotFoundError } from '../models/PriceSetNotFoundError.js';
import { type PriceSetToCreate } from '../models/PriceSetToCreate.js';
import { type PriceSetToUpdate } from '../models/PriceSetToUpdate.js';
import { PriceSetManagementInputPort } from './PriceSetManagementInputPort.js';

describe(PriceSetManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let priceSetManagementInputPort: PriceSetManagementInputPort;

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

    priceSetManagementInputPort = new PriceSetManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having price sets', () => {
      let priceSetsToCreateFixture: PriceSetToCreate[];

      beforeAll(() => {
        priceSetsToCreateFixture = [
          {
            prices: [
              {
                currencyCode: PriceFixtures.any.currencyCode,
                decimals: PriceFixtures.any.decimals,
                value: PriceFixtures.any.value,
              },
              {
                currencyCode: PriceFixtures.withCurrencyCodeEur.currencyCode,
                decimals: PriceFixtures.withCurrencyCodeEur.decimals,
                value: PriceFixtures.withCurrencyCodeEur.value,
              },
            ],
          },
          {
            prices: [],
          },
        ];
      });

      describe('when called, and queryBus.send() returns the price sets in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(PriceSetFixtures.any.id)
            .mockReturnValueOnce(PriceFixtures.any.id)
            .mockReturnValueOnce(PriceFixtures.withCurrencyCodeEur.id)
            .mockReturnValueOnce(PriceSetFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            PriceSetFixtures.another,
            PriceSetFixtures.any,
          ]);

          result = await priceSetManagementInputPort.createMany(
            priceSetsToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyPriceSetCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            CreateManyPriceSetCommandFixtures.any,
          );
        });

        it('should send a PriceSetFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new PriceSetFindQuery({
              filters: {
                ids: [PriceSetFixtures.any.id, PriceSetFixtures.another.id],
              },
            }),
          );
        });

        it('should return the price sets in the requested order', () => {
          expect(result).toStrictEqual([
            PriceSetFixtures.any,
            PriceSetFixtures.another,
          ]);
        });
      });

      describe('when called, and queryBus.send() misses a price set', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(PriceSetFixtures.any.id)
            .mockReturnValueOnce(PriceFixtures.any.id)
            .mockReturnValueOnce(PriceFixtures.withCurrencyCodeEur.id)
            .mockReturnValueOnce(PriceSetFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([PriceSetFixtures.another]);

          result = await priceSetManagementInputPort.createMany(
            priceSetsToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the price sets found', () => {
          expect(result).toStrictEqual([PriceSetFixtures.another]);
        });
      });

      describe('when called, and commandBus.send() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('send rejected');
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await priceSetManagementInputPort.createMany(
              priceSetsToCreateFixture,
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
      let result: unknown;

      beforeAll(async () => {
        result = await priceSetManagementInputPort.deleteMany([
          PriceSetFixtures.any.id,
        ]);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyPriceSetCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new DeleteManyPriceSetCommand([PriceSetFixtures.any.id]),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.update', () => {
    let priceSetToUpdateFixture: PriceSetToUpdate;

    beforeAll(() => {
      priceSetToUpdateFixture = {
        id: PriceSetFixtures.any.id,
        prices: [
          {
            currencyCode: PriceFixtures.any.currencyCode,
            decimals: PriceFixtures.any.decimals,
            value: PriceFixtures.any.value,
          },
        ],
      };
    });

    describe('when called, and queryBus.send() returns the price set', () => {
      let result: unknown;

      beforeAll(async () => {
        uuidV4GeneratorMock.generate.mockReturnValueOnce(PriceFixtures.any.id);
        queryBusMock.send.mockResolvedValueOnce([PriceSetFixtures.any]);

        result = await priceSetManagementInputPort.update(
          priceSetToUpdateFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdatePriceSetCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          UpdatePriceSetCommandFixtures.any,
        );
      });

      it('should send a PriceSetFindQuery', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new PriceSetFindQuery({
            filters: { ids: [PriceSetFixtures.any.id] },
          }),
        );
      });

      it('should return the price set', () => {
        expect(result).toStrictEqual(PriceSetFixtures.any);
      });
    });

    describe('when called, and queryBus.send() returns no price set', () => {
      let thrown: unknown;

      beforeAll(async () => {
        uuidV4GeneratorMock.generate.mockReturnValueOnce(PriceFixtures.any.id);
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await priceSetManagementInputPort.update(priceSetToUpdateFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw PriceSetNotFoundError', () => {
        expect(thrown).toBeInstanceOf(PriceSetNotFoundError);
      });
    });
  });
});
