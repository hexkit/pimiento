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

import { ShippingOptionRemovalService } from '../../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { StockLocationScopeService } from '../../../../stockLocations/application/services/StockLocationScopeService.js';
import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyFulfillmentSetCommandHandler } from '../../../application/handlers/CreateManyFulfillmentSetCommandHandler.js';
import { DeleteManyFulfillmentSetCommandHandler } from '../../../application/handlers/DeleteManyFulfillmentSetCommandHandler.js';
import { FulfillmentSetFindQueryHandler } from '../../../application/handlers/FulfillmentSetFindQueryHandler.js';
import { UpdateFulfillmentSetCommandHandler } from '../../../application/handlers/UpdateFulfillmentSetCommandHandler.js';
import { DeleteManyFulfillmentSetCommand } from '../../../application/models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetManagementInputPort } from '../../../application/ports/FulfillmentSetManagementInputPort.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../../../application/ports/FulfillmentSetPersistenceOutputPort.js';
import { FulfillmentSetPersistencePrismaAdapter } from '../../prisma/adapters/FulfillmentSetPersistencePrismaAdapter.js';
import { FulfillmentSetContainerModule } from './FulfillmentSetContainerModule.js';

const FULFILLMENT_SET_ID_FIXTURE: string =
  '30000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
}

function bindStockLocationScopeService(container: Container): void {
  container.bind(StockLocationScopeService).toConstantValue({
    assertStockLocationsOfStores: vitest.fn(),
  } as unknown as StockLocationScopeService);
}

function bindShippingOptionRemovalService(container: Container): void {
  container.bind(ShippingOptionRemovalService).toConstantValue({
    removeMany: vitest.fn(),
  } as unknown as ShippingOptionRemovalService);
}

describe(FulfillmentSetContainerModule, () => {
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
        bindStockLocationScopeService(container);
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new FulfillmentSetContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyFulfillmentSetCommandHandler',
          CreateManyFulfillmentSetCommandHandler,
        ],
        [
          'DeleteManyFulfillmentSetCommandHandler',
          DeleteManyFulfillmentSetCommandHandler,
        ],
        ['FulfillmentSetFindQueryHandler', FulfillmentSetFindQueryHandler],
        [
          'FulfillmentSetManagementInputPort',
          FulfillmentSetManagementInputPort,
        ],
        [
          'UpdateFulfillmentSetCommandHandler',
          UpdateFulfillmentSetCommandHandler,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind fulfillmentSetPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: FulfillmentSetPersistenceOutputPort = container.get(
          fulfillmentSetPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          FulfillmentSetPersistencePrismaAdapter,
        );
        expect(
          container.get(fulfillmentSetPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyFulfillmentSetCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          fulfillmentSet: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: FULFILLMENT_SET_ID_FIXTURE,
                name: 'Home delivery',
                stock_location_id: '60000000-0000-4000-8000-000000000001',
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindStoreReferenceResolver(container);
        bindStockLocationScopeService(container);
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new FulfillmentSetContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new DeleteManyFulfillmentSetCommand({
            ids: [FULFILLMENT_SET_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: {
              in: [FULFILLMENT_SET_ID_FIXTURE],
            },
          },
        });
      });
    });
  });
});
