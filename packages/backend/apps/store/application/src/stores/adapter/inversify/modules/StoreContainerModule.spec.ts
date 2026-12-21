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

import { StoreFixtures } from '../../../application/fixtures/StoreFixtures.js';
import { CreateStoreCommandHandler } from '../../../application/handlers/CreateStoreCommandHandler.js';
import { DeleteStoreCommandHandler } from '../../../application/handlers/DeleteStoreCommandHandler.js';
import { StoreFindQueryHandler } from '../../../application/handlers/StoreFindQueryHandler.js';
import { StoreSearchQueryHandler } from '../../../application/handlers/StoreSearchQueryHandler.js';
import { UpdateStoreCommandHandler } from '../../../application/handlers/UpdateStoreCommandHandler.js';
import { CreateStoreCommand } from '../../../application/models/CreateStoreCommand.js';
import { StoresCreatedEvent } from '../../../application/models/StoresCreatedEvent.js';
import {
  type StoreEventOutputPort,
  storeEventOutputPortIdentifier,
} from '../../../application/ports/StoreEventOutputPort.js';
import { StoreManagementInputPort } from '../../../application/ports/StoreManagementInputPort.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../../../application/ports/StorePersistenceOutputPort.js';
import { StoreSearchQueryValidator } from '../../../application/services/StoreSearchQueryValidator.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import {
  type RecordedSend,
  RecordingAmqpTransportProvider,
} from '../../amqp/fixtures/RecordingAmqpTransportProvider.js';
import { StoreEventCqrsAdapter } from '../../cqrs/adapters/StoreEventCqrsAdapter.js';
import { StorePersistencePrismaAdapter } from '../../prisma/adapters/StorePersistencePrismaAdapter.js';
import { StoreContainerModule } from './StoreContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(StoreContainerModule, () => {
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
        container.load(new StoreContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['CreateStoreCommandHandler', CreateStoreCommandHandler],
        ['UpdateStoreCommandHandler', UpdateStoreCommandHandler],
        ['DeleteStoreCommandHandler', DeleteStoreCommandHandler],
        ['StoreFindQueryHandler', StoreFindQueryHandler],
        ['StoreSearchQueryHandler', StoreSearchQueryHandler],
        ['StoreSearchQueryValidator', StoreSearchQueryValidator],
        ['StoreManagementInputPort', StoreManagementInputPort],
        ['UuidV4Generator', UuidV4Generator],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind storeEventOutputPortIdentifier to the CQRS adapter as a singleton', () => {
        const firstBinding: StoreEventOutputPort = container.get(
          storeEventOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(StoreEventCqrsAdapter);
        expect(container.get(storeEventOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });

      it('should bind storePersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: StorePersistenceOutputPort = container.get(
          storePersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(StorePersistencePrismaAdapter);
        expect(container.get(storePersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateStoreCommand is sent', () => {
      let createMock: ReturnType<typeof vitest.fn>;
      let transportProvider: RecordingAmqpTransportProvider;

      beforeAll(async () => {
        createMock = vitest.fn(async () => ({}));
        transportProvider = new RecordingAmqpTransportProvider();

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          store: {
            create: createMock,
          },
        });
        container.load(new StoreContainerModule());

        const provider: CqrsProvider = new CqrsProvider([transportProvider], {
          logger: false,
        });

        await provider.provide(container);

        container
          .bind(eventBusIdentifier)
          .toConstantValue(provider.getEventBus());

        await provider
          .getCommandBus()
          .send(
            new CreateStoreCommand(
              StoreFixtures.any.id,
              StoreFixtures.any.name,
            ),
          );
      });

      it('should handle the command through the sync transport', () => {
        expect(createMock).toHaveBeenCalledExactlyOnceWith({
          data: {
            id: StoreFixtures.any.id,
            name: StoreFixtures.any.name,
          },
        });
      });

      it('should send one StoresCreatedEvent through the AMQP transport', () => {
        expect(transportProvider.sends).toStrictEqual<RecordedSend[]>([
          {
            message: new StoresCreatedEvent([StoreFixtures.any.id]),
            params: {
              address: '/exchanges/stores.events/store.stores.created',
              connectionIdentifier: amqpConnectionIdentifier,
            },
          },
        ]);
      });
    });
  });
});
