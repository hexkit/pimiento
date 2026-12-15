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

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { prismaClientServiceIdentifier } from '../../../../prisma/adapter/inversify/models/prismaClientServiceIdentifier.js';
import { StoreFixtures } from '../../../application/fixtures/StoreFixtures.js';
import { CreateStoreCommandHandler } from '../../../application/handlers/CreateStoreCommandHandler.js';
import { DeleteStoreCommandHandler } from '../../../application/handlers/DeleteStoreCommandHandler.js';
import { StoreFindQueryHandler } from '../../../application/handlers/StoreFindQueryHandler.js';
import { UpdateStoreCommandHandler } from '../../../application/handlers/UpdateStoreCommandHandler.js';
import { CreateStoreCommand } from '../../../application/models/CreateStoreCommand.js';
import { StoreManagementInputPort } from '../../../application/ports/StoreManagementInputPort.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../../../application/ports/StorePersistenceOutputPort.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { StorePersistencePrismaAdapter } from '../../prisma/adapters/StorePersistencePrismaAdapter.js';
import { StoreContainerModule } from './StoreContainerModule.js';

describe(StoreContainerModule, () => {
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
        container
          .bind(prismaClientServiceIdentifier)
          .toConstantValue({} as PrismaClient);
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

      beforeAll(async () => {
        createMock = vitest.fn(async () => ({}));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          store: {
            create: createMock,
          },
        } as unknown as PrismaClient);
        container.load(new StoreContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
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
    });
  });
});
