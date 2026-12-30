import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { productCategoryPersistenceOutputPortIdentifier } from '../../../../productCategories/application/ports/ProductCategoryPersistenceOutputPort.js';
import { EffectiveTaxClassService } from '../../../../productCategories/application/services/EffectiveTaxClassService.js';
import { productOptionPersistenceOutputPortIdentifier } from '../../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { CreateManyProductCommandHandler } from '../../../../products/application/handlers/CreateManyProductCommandHandler.js';
import { DeleteManyProductCommandHandler } from '../../../../products/application/handlers/DeleteManyProductCommandHandler.js';
import { ProductFindQueryHandler } from '../../../../products/application/handlers/ProductFindQueryHandler.js';
import { UpdateProductCommandHandler } from '../../../../products/application/handlers/UpdateProductCommandHandler.js';
import { productEventOutputPortIdentifier } from '../../../../products/application/ports/ProductEventOutputPort.js';
import { ProductManagementInputPort } from '../../../../products/application/ports/ProductManagementInputPort.js';
import { productPersistenceOutputPortIdentifier } from '../../../../products/application/ports/ProductPersistenceOutputPort.js';
import { ProductRelationService } from '../../../../products/application/services/ProductRelationService.js';
import { ProductRemovalService } from '../../../../products/application/services/ProductRemovalService.js';
import { productTagPersistenceOutputPortIdentifier } from '../../../../productTags/application/ports/ProductTagPersistenceOutputPort.js';
import { productTypePersistenceOutputPortIdentifier } from '../../../../productTypes/application/ports/ProductTypePersistenceOutputPort.js';
import { ShippingProfileReferenceResolver } from '../../../../shippingProfileDirectory/application/services/ShippingProfileReferenceResolver.js';
import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { ProductContainerModule } from './ProductContainerModule.js';

const PRISMA_CLIENT_IDENTIFIER: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ProductContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          commandBusIdentifier,
          queryBusIdentifier,
          PRISMA_CLIENT_IDENTIFIER,
          EffectiveTaxClassService,
          productCategoryPersistenceOutputPortIdentifier,
          productOptionPersistenceOutputPortIdentifier,
          productTagPersistenceOutputPortIdentifier,
          productTypePersistenceOutputPortIdentifier,
          productEventOutputPortIdentifier,
          productPersistenceOutputPortIdentifier,
          ShippingProfileReferenceResolver,
          StoreReferenceResolver,
          ProductRemovalService,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(new UuidContainerModule(), new ProductContainerModule());
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'CreateManyProductCommandHandler',
          CreateManyProductCommandHandler,
          CreateManyProductCommandHandler,
        ],
        [
          'DeleteManyProductCommandHandler',
          DeleteManyProductCommandHandler,
          DeleteManyProductCommandHandler,
        ],
        [
          'ProductFindQueryHandler',
          ProductFindQueryHandler,
          ProductFindQueryHandler,
        ],
        [
          'UpdateProductCommandHandler',
          UpdateProductCommandHandler,
          UpdateProductCommandHandler,
        ],
        [
          'ProductManagementInputPort',
          ProductManagementInputPort,
          ProductManagementInputPort,
        ],
        [
          'ProductRelationService',
          ProductRelationService,
          ProductRelationService,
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
