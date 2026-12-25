import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  commandBusIdentifier,
  eventBusIdentifier,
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
import { ShippingProfilesDeletedEvent } from '../../../application/models/ShippingProfilesDeletedEvent.js';
import { ShippingProfileManagementInputPort } from '../../../application/ports/ShippingProfileManagementInputPort.js';
import {
  type RecordedSend,
  RecordingAmqpTransportProvider,
} from '../../amqp/fixtures/RecordingAmqpTransportProvider.js';
import { ShippingProfileContainerModule } from './ShippingProfileContainerModule.js';
import { ShippingProfileRemovalContainerModule } from './ShippingProfileRemovalContainerModule.js';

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
        const eventBus: EventBus = {
          send: (): void => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(eventBusIdentifier).toConstantValue(eventBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        bindStoreReferenceResolver(container);
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new ShippingProfileRemovalContainerModule(),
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
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyShippingProfileCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;
      let transportProvider: RecordingAmqpTransportProvider;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));
        transportProvider = new RecordingAmqpTransportProvider();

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
          new ShippingProfileRemovalContainerModule(),
          new ShippingProfileContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([transportProvider], {
          logger: false,
        });

        await provider.provide(container);

        container
          .bind(eventBusIdentifier)
          .toConstantValue(provider.getEventBus());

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

      it('should send one ShippingProfilesDeletedEvent through the AMQP transport', () => {
        expect(transportProvider.sends).toStrictEqual<RecordedSend[]>([
          {
            message: new ShippingProfilesDeletedEvent([
              SHIPPING_PROFILE_ID_FIXTURE,
            ]),
            params: {
              address:
                '/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.deleted',
              connectionIdentifier: amqpConnectionIdentifier,
            },
          },
        ]);
      });
    });
  });
});
