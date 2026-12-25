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
import { CreateManyProductTagCommandHandler } from '../../../application/handlers/CreateManyProductTagCommandHandler.js';
import { DeleteManyProductTagCommandHandler } from '../../../application/handlers/DeleteManyProductTagCommandHandler.js';
import { ProductTagFindQueryHandler } from '../../../application/handlers/ProductTagFindQueryHandler.js';
import { UpdateProductTagCommandHandler } from '../../../application/handlers/UpdateProductTagCommandHandler.js';
import { DeleteManyProductTagCommand } from '../../../application/models/DeleteManyProductTagCommand.js';
import { ProductTagManagementInputPort } from '../../../application/ports/ProductTagManagementInputPort.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../../../application/ports/ProductTagPersistenceOutputPort.js';
import { ProductTagPersistencePrismaAdapter } from '../../prisma/adapters/ProductTagPersistencePrismaAdapter.js';
import { ProductTagContainerModule } from './ProductTagContainerModule.js';

const PRODUCT_TAG_ID_FIXTURE: string = '50000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
}

describe(ProductTagContainerModule, () => {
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
          new ProductTagContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyProductTagCommandHandler',
          CreateManyProductTagCommandHandler,
        ],
        [
          'DeleteManyProductTagCommandHandler',
          DeleteManyProductTagCommandHandler,
        ],
        ['ProductTagFindQueryHandler', ProductTagFindQueryHandler],
        ['ProductTagManagementInputPort', ProductTagManagementInputPort],
        ['UpdateProductTagCommandHandler', UpdateProductTagCommandHandler],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind productTagPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ProductTagPersistenceOutputPort = container.get(
          productTagPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(ProductTagPersistencePrismaAdapter);
        expect(container.get(productTagPersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyProductTagCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          productTag: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: PRODUCT_TAG_ID_FIXTURE,
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
                value: 'Summer',
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new ProductTagContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new DeleteManyProductTagCommand({
            ids: [PRODUCT_TAG_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: { in: [PRODUCT_TAG_ID_FIXTURE] },
            store_id: { in: [STORE_ID_FIXTURE] },
          },
        });
      });
    });
  });
});
