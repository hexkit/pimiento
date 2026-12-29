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
import { TaxClassReferenceResolver } from '../../../../taxClassDirectory/application/services/TaxClassReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyProductCategoryCommandHandler } from '../../../application/handlers/CreateManyProductCategoryCommandHandler.js';
import { DeleteManyProductCategoryCommandHandler } from '../../../application/handlers/DeleteManyProductCategoryCommandHandler.js';
import { ProductCategoryFindQueryHandler } from '../../../application/handlers/ProductCategoryFindQueryHandler.js';
import { UpdateProductCategoryCommandHandler } from '../../../application/handlers/UpdateProductCategoryCommandHandler.js';
import { DeleteManyProductCategoryCommand } from '../../../application/models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryManagementInputPort } from '../../../application/ports/ProductCategoryManagementInputPort.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../../../application/ports/ProductCategoryPersistenceOutputPort.js';
import { EffectiveTaxClassService } from '../../../application/services/EffectiveTaxClassService.js';
import { ProductCategoryPersistencePrismaAdapter } from '../../prisma/adapters/ProductCategoryPersistencePrismaAdapter.js';
import { ProductCategoryContainerModule } from './ProductCategoryContainerModule.js';

const PRODUCT_CATEGORY_ID_FIXTURE: string =
  '50000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindReferenceResolvers(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
  container.bind(TaxClassReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as TaxClassReferenceResolver);
}

describe(ProductCategoryContainerModule, () => {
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
        bindReferenceResolvers(container);
        container.load(
          new UuidContainerModule(),
          new ProductCategoryContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyProductCategoryCommandHandler',
          CreateManyProductCategoryCommandHandler,
        ],
        [
          'DeleteManyProductCategoryCommandHandler',
          DeleteManyProductCategoryCommandHandler,
        ],
        ['EffectiveTaxClassService', EffectiveTaxClassService],
        ['ProductCategoryFindQueryHandler', ProductCategoryFindQueryHandler],
        [
          'ProductCategoryManagementInputPort',
          ProductCategoryManagementInputPort,
        ],
        [
          'UpdateProductCategoryCommandHandler',
          UpdateProductCategoryCommandHandler,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind productCategoryPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ProductCategoryPersistenceOutputPort =
          container.get(productCategoryPersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          ProductCategoryPersistencePrismaAdapter,
        );
        expect(
          container.get(productCategoryPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyProductCategoryCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          productCategory: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: PRODUCT_CATEGORY_ID_FIXTURE,
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
                value: 'Summer',
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindReferenceResolvers(container);
        container.load(
          new UuidContainerModule(),
          new ProductCategoryContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new DeleteManyProductCategoryCommand({
            ids: [PRODUCT_CATEGORY_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: { in: [PRODUCT_CATEGORY_ID_FIXTURE] },
            store_id: { in: [STORE_ID_FIXTURE] },
          },
        });
      });
    });
  });
});
