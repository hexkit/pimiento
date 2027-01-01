import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyStockLocationCommandHandler } from '../../../application/handlers/CreateManyStockLocationCommandHandler.js';
import { DeleteManyStockLocationCommandHandler } from '../../../application/handlers/DeleteManyStockLocationCommandHandler.js';
import { StockLocationFindQueryHandler } from '../../../application/handlers/StockLocationFindQueryHandler.js';
import { UpdateStockLocationCommandHandler } from '../../../application/handlers/UpdateStockLocationCommandHandler.js';
import { StockLocationManagementInputPort } from '../../../application/ports/StockLocationManagementInputPort.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../../../application/ports/StockLocationPersistenceOutputPort.js';
import { StockLocationScopeService } from '../../../application/services/StockLocationScopeService.js';
import { StockLocationPersistencePrismaAdapter } from '../../prisma/adapters/StockLocationPersistencePrismaAdapter.js';
import { StockLocationContainerModule } from './StockLocationContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(StockLocationContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(commandBusIdentifier)
          .toConstantValue(Symbol() as unknown as CommandBus);
        container
          .bind(queryBusIdentifier)
          .toConstantValue(Symbol() as unknown as QueryBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        container.bind(StoreReferenceResolver).toConstantValue({
          resolve: vitest.fn(),
        } as unknown as StoreReferenceResolver);
        container.load(
          new UuidContainerModule(),
          new StockLocationContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyStockLocationCommandHandler',
          CreateManyStockLocationCommandHandler,
        ],
        [
          'DeleteManyStockLocationCommandHandler',
          DeleteManyStockLocationCommandHandler,
        ],
        ['StockLocationFindQueryHandler', StockLocationFindQueryHandler],
        ['StockLocationManagementInputPort', StockLocationManagementInputPort],
        ['StockLocationScopeService', StockLocationScopeService],
        [
          'UpdateStockLocationCommandHandler',
          UpdateStockLocationCommandHandler,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind stockLocationPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: StockLocationPersistenceOutputPort = container.get(
          stockLocationPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          StockLocationPersistencePrismaAdapter,
        );
        expect(
          container.get(stockLocationPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });
});
