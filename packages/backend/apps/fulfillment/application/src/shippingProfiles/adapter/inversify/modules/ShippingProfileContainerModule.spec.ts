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
import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyShippingProfileCommandHandler } from '../../../application/handlers/CreateManyShippingProfileCommandHandler.js';
import { DeleteManyShippingProfileCommandHandler } from '../../../application/handlers/DeleteManyShippingProfileCommandHandler.js';
import { ShippingProfileFindQueryHandler } from '../../../application/handlers/ShippingProfileFindQueryHandler.js';
import { UpdateShippingProfileCommandHandler } from '../../../application/handlers/UpdateShippingProfileCommandHandler.js';
import { DeleteManyShippingProfileCommand } from '../../../application/models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileManagementInputPort } from '../../../application/ports/ShippingProfileManagementInputPort.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../../../application/ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingProfilePersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfilePersistencePrismaAdapter.js';
import { ShippingProfileContainerModule } from './ShippingProfileContainerModule.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '50000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
}

function bindShippingOptionRemovalService(container: Container): void {
  container.bind(ShippingOptionRemovalService).toConstantValue({
    removeMany: vitest.fn(),
  } as unknown as ShippingOptionRemovalService);
}

describe(ShippingProfileContainerModule, () => {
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
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new ShippingProfileContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyShippingProfileCommandHandler',
          CreateManyShippingProfileCommandHandler,
        ],
        [
          'DeleteManyShippingProfileCommandHandler',
          DeleteManyShippingProfileCommandHandler,
        ],
        ['ShippingProfileFindQueryHandler', ShippingProfileFindQueryHandler],
        [
          'ShippingProfileManagementInputPort',
          ShippingProfileManagementInputPort,
        ],
        [
          'UpdateShippingProfileCommandHandler',
          UpdateShippingProfileCommandHandler,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind shippingProfilePersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ShippingProfilePersistenceOutputPort =
          container.get(shippingProfilePersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          ShippingProfilePersistencePrismaAdapter,
        );
        expect(
          container.get(shippingProfilePersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyShippingProfileCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          shippingProfile: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: SHIPPING_PROFILE_ID_FIXTURE,
                name: 'Standard',
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindStoreReferenceResolver(container);
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new ShippingProfileContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new DeleteManyShippingProfileCommand({
            ids: [SHIPPING_PROFILE_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: {
              in: [SHIPPING_PROFILE_ID_FIXTURE],
            },
          },
        });
      });
    });
  });
});
