import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyPriceRegionCommandFixtures } from '../../../application/fixtures/CreateManyPriceRegionCommandFixtures.js';
import { PriceRegionFixtures } from '../../../application/fixtures/PriceRegionFixtures.js';
import { CreateManyPriceRegionCommandHandler } from '../../../application/handlers/CreateManyPriceRegionCommandHandler.js';
import { DeleteManyPriceRegionCommandHandler } from '../../../application/handlers/DeleteManyPriceRegionCommandHandler.js';
import { PriceRegionCountryFindQueryHandler } from '../../../application/handlers/PriceRegionCountryFindQueryHandler.js';
import { PriceRegionFindQueryHandler } from '../../../application/handlers/PriceRegionFindQueryHandler.js';
import { UpdatePriceRegionCommandHandler } from '../../../application/handlers/UpdatePriceRegionCommandHandler.js';
import { PriceRegionCountryManagementInputPort } from '../../../application/ports/PriceRegionCountryManagementInputPort.js';
import {
  type PriceRegionCountryPersistenceOutputPort,
  priceRegionCountryPersistenceOutputPortIdentifier,
} from '../../../application/ports/PriceRegionCountryPersistenceOutputPort.js';
import { PriceRegionManagementInputPort } from '../../../application/ports/PriceRegionManagementInputPort.js';
import {
  type PriceRegionPersistenceOutputPort,
  priceRegionPersistenceOutputPortIdentifier,
} from '../../../application/ports/PriceRegionPersistenceOutputPort.js';
import { PriceRegionCountryPersistencePrismaAdapter } from '../../prisma/adapters/PriceRegionCountryPersistencePrismaAdapter.js';
import { PriceRegionPersistencePrismaAdapter } from '../../prisma/adapters/PriceRegionPersistencePrismaAdapter.js';
import { PriceRegionContainerModule } from './PriceRegionContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: async <TItem>(items: readonly TItem[]): Promise<TItem[]> => [
      ...items,
    ],
  } as unknown as StoreReferenceResolver);
}

describe(PriceRegionContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new PriceRegionContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyPriceRegionCommandHandler',
          CreateManyPriceRegionCommandHandler,
        ],
        [
          'DeleteManyPriceRegionCommandHandler',
          DeleteManyPriceRegionCommandHandler,
        ],
        [
          'PriceRegionCountryFindQueryHandler',
          PriceRegionCountryFindQueryHandler,
        ],
        ['PriceRegionFindQueryHandler', PriceRegionFindQueryHandler],
        ['UpdatePriceRegionCommandHandler', UpdatePriceRegionCommandHandler],
        [
          'PriceRegionCountryManagementInputPort',
          PriceRegionCountryManagementInputPort,
        ],
        ['PriceRegionManagementInputPort', PriceRegionManagementInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind priceRegionCountryPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: PriceRegionCountryPersistenceOutputPort =
          container.get(priceRegionCountryPersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          PriceRegionCountryPersistencePrismaAdapter,
        );
        expect(
          container.get(priceRegionCountryPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });

      it('should bind priceRegionPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: PriceRegionPersistenceOutputPort = container.get(
          priceRegionPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          PriceRegionPersistencePrismaAdapter,
        );
        expect(container.get(priceRegionPersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateManyPriceRegionCommand is sent', () => {
      let priceRegionCreateManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        priceRegionCreateManyMock = vitest.fn();

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: async (
            callback: (transactionClient: unknown) => Promise<void>,
          ): Promise<void> =>
            callback({
              priceRegion: { createMany: priceRegionCreateManyMock },
            }),
        });
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new PriceRegionContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(CreateManyPriceRegionCommandFixtures.withNoCountries);
      });

      it('should handle the command through the sync transport', () => {
        expect(priceRegionCreateManyMock).toHaveBeenCalledExactlyOnceWith({
          data: [
            {
              currency_code: PriceRegionFixtures.any.currencyCode,
              id: PriceRegionFixtures.any.id,
              name: PriceRegionFixtures.any.name,
              prices_include_tax: PriceRegionFixtures.any.pricesIncludeTax,
              store_id: PriceRegionFixtures.any.storeId,
            },
          ],
        });
      });
    });
  });
});
