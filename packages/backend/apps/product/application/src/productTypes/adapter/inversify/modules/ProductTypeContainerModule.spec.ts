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
import { CreateManyProductTypeCommandHandler } from '../../../application/handlers/CreateManyProductTypeCommandHandler.js';
import { DeleteManyProductTypeCommandHandler } from '../../../application/handlers/DeleteManyProductTypeCommandHandler.js';
import { ProductTypeFindQueryHandler } from '../../../application/handlers/ProductTypeFindQueryHandler.js';
import { UpdateProductTypeCommandHandler } from '../../../application/handlers/UpdateProductTypeCommandHandler.js';
import { DeleteManyProductTypeCommand } from '../../../application/models/DeleteManyProductTypeCommand.js';
import { ProductTypeManagementInputPort } from '../../../application/ports/ProductTypeManagementInputPort.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../../../application/ports/ProductTypePersistenceOutputPort.js';
import { ProductTypePersistencePrismaAdapter } from '../../prisma/adapters/ProductTypePersistencePrismaAdapter.js';
import { ProductTypeContainerModule } from './ProductTypeContainerModule.js';

const PRODUCT_TYPE_ID_FIXTURE: string = '60000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
}

describe(ProductTypeContainerModule, () => {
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
          new ProductTypeContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyProductTypeCommandHandler',
          CreateManyProductTypeCommandHandler,
        ],
        [
          'DeleteManyProductTypeCommandHandler',
          DeleteManyProductTypeCommandHandler,
        ],
        ['ProductTypeFindQueryHandler', ProductTypeFindQueryHandler],
        ['ProductTypeManagementInputPort', ProductTypeManagementInputPort],
        ['UpdateProductTypeCommandHandler', UpdateProductTypeCommandHandler],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind productTypePersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ProductTypePersistenceOutputPort = container.get(
          productTypePersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          ProductTypePersistencePrismaAdapter,
        );
        expect(container.get(productTypePersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyProductTypeCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          productType: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: PRODUCT_TYPE_ID_FIXTURE,
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
                value: 'Shirt',
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new ProductTypeContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new DeleteManyProductTypeCommand({
            ids: [PRODUCT_TYPE_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: { in: [PRODUCT_TYPE_ID_FIXTURE] },
            store_id: { in: [STORE_ID_FIXTURE] },
          },
        });
      });
    });
  });
});
