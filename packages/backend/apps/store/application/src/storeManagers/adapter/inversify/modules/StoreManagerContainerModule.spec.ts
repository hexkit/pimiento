import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { storePersistenceOutputPortIdentifier } from '../../../../stores/application/ports/StorePersistenceOutputPort.js';
import { userDirectoryOutputPortIdentifier } from '../../../../userDirectory/application/ports/UserDirectoryOutputPort.js';
import { userEntityRefPersistenceOutputPortIdentifier } from '../../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import { AddStoreManagerCommandHandler } from '../../../application/handlers/AddStoreManagerCommandHandler.js';
import { RemoveStoreManagerCommandHandler } from '../../../application/handlers/RemoveStoreManagerCommandHandler.js';
import { StoreManagerFindQueryHandler } from '../../../application/handlers/StoreManagerFindQueryHandler.js';
import { StoreManagerManagementInputPort } from '../../../application/ports/StoreManagerManagementInputPort.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../../../application/ports/StoreManagerPersistenceOutputPort.js';
import { ExistingStoreIdResolver } from '../../../application/services/ExistingStoreIdResolver.js';
import { StoreManagerPersistencePrismaAdapter } from '../../prisma/adapters/StoreManagerPersistencePrismaAdapter.js';
import { StoreManagerContainerModule } from './StoreManagerContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(StoreManagerContainerModule, () => {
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
        container.bind(storePersistenceOutputPortIdentifier).toConstantValue({
          create: async (): Promise<void> => undefined,
          delete: async (): Promise<void> => undefined,
          findMany: async (): Promise<[]> => [],
          findOne: async (): Promise<null> => null,
          update: async (): Promise<void> => undefined,
        });
        container.bind(userDirectoryOutputPortIdentifier).toConstantValue({
          findExisting: async (): Promise<string[]> => [],
        });
        container
          .bind(userEntityRefPersistenceOutputPortIdentifier)
          .toConstantValue({
            add: async (): Promise<string[]> => [],
            findMany: async (): Promise<string[]> => [],
            findOne: async (): Promise<null> => null,
            remove: async (): Promise<void> => undefined,
          });
        container.load(new StoreManagerContainerModule());
      });

      it.each<[string, Newable<object>]>([
        ['AddStoreManagerCommandHandler', AddStoreManagerCommandHandler],
        ['RemoveStoreManagerCommandHandler', RemoveStoreManagerCommandHandler],
        ['StoreManagerFindQueryHandler', StoreManagerFindQueryHandler],
        ['StoreManagerManagementInputPort', StoreManagerManagementInputPort],
        ['ExistingStoreIdResolver', ExistingStoreIdResolver],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind storeManagerPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: StoreManagerPersistenceOutputPort = container.get(
          storeManagerPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          StoreManagerPersistencePrismaAdapter,
        );
        expect(container.get(storeManagerPersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });
});
