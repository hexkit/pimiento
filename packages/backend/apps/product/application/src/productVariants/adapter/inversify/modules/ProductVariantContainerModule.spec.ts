import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { priceSetOutputPortIdentifier } from '../../../../priceSets/application/ports/PriceSetOutputPort.js';
import { productEventOutputPortIdentifier } from '../../../../products/application/ports/ProductEventOutputPort.js';
import { productPersistenceOutputPortIdentifier } from '../../../../products/application/ports/ProductPersistenceOutputPort.js';
import { CreateManyProductVariantCommandHandler } from '../../../../productVariants/application/handlers/CreateManyProductVariantCommandHandler.js';
import { DeleteManyProductVariantCommandHandler } from '../../../../productVariants/application/handlers/DeleteManyProductVariantCommandHandler.js';
import { ProductVariantFindQueryHandler } from '../../../../productVariants/application/handlers/ProductVariantFindQueryHandler.js';
import { UpdateProductVariantCommandHandler } from '../../../../productVariants/application/handlers/UpdateProductVariantCommandHandler.js';
import { ProductVariantManagementInputPort } from '../../../../productVariants/application/ports/ProductVariantManagementInputPort.js';
import { productVariantPersistenceOutputPortIdentifier } from '../../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantRemovalService } from '../../../../productVariants/application/services/ProductVariantRemovalService.js';
import { ProductVariantScopeService } from '../../../../productVariants/application/services/ProductVariantScopeService.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { ProductVariantContainerModule } from './ProductVariantContainerModule.js';

const PRISMA_CLIENT_IDENTIFIER: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ProductVariantContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          commandBusIdentifier,
          queryBusIdentifier,
          PRISMA_CLIENT_IDENTIFIER,
          productEventOutputPortIdentifier,
          productPersistenceOutputPortIdentifier,
          productVariantPersistenceOutputPortIdentifier,
          priceSetOutputPortIdentifier,
          ProductVariantRemovalService,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(
          new UuidContainerModule(),
          new ProductVariantContainerModule(),
        );
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'CreateManyProductVariantCommandHandler',
          CreateManyProductVariantCommandHandler,
          CreateManyProductVariantCommandHandler,
        ],
        [
          'DeleteManyProductVariantCommandHandler',
          DeleteManyProductVariantCommandHandler,
          DeleteManyProductVariantCommandHandler,
        ],
        [
          'ProductVariantFindQueryHandler',
          ProductVariantFindQueryHandler,
          ProductVariantFindQueryHandler,
        ],
        [
          'UpdateProductVariantCommandHandler',
          UpdateProductVariantCommandHandler,
          UpdateProductVariantCommandHandler,
        ],
        [
          'ProductVariantManagementInputPort',
          ProductVariantManagementInputPort,
          ProductVariantManagementInputPort,
        ],
        [
          'ProductVariantScopeService',
          ProductVariantScopeService,
          ProductVariantScopeService,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          expected: Newable<object>,
        ) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(expected);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });
});
