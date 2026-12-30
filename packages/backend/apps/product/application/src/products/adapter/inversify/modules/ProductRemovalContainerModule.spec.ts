import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { priceSetOutputPortIdentifier } from '../../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ProductEventCqrsAdapter } from '../../../../products/adapter/cqrs/adapters/ProductEventCqrsAdapter.js';
import { ProductPersistencePrismaAdapter } from '../../../../products/adapter/prisma/adapters/ProductPersistencePrismaAdapter.js';
import { productEventOutputPortIdentifier } from '../../../../products/application/ports/ProductEventOutputPort.js';
import { productPersistenceOutputPortIdentifier } from '../../../../products/application/ports/ProductPersistenceOutputPort.js';
import { ProductRemovalService } from '../../../../products/application/services/ProductRemovalService.js';
import { ProductVariantPersistencePrismaAdapter } from '../../../../productVariants/adapter/prisma/adapters/ProductVariantPersistencePrismaAdapter.js';
import { productVariantPersistenceOutputPortIdentifier } from '../../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantRemovalService } from '../../../../productVariants/application/services/ProductVariantRemovalService.js';
import { ProductRemovalContainerModule } from './ProductRemovalContainerModule.js';

const PRISMA_CLIENT_IDENTIFIER: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ProductRemovalContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          commandBusIdentifier,
          eventBusIdentifier,
          queryBusIdentifier,
          PRISMA_CLIENT_IDENTIFIER,
          priceSetOutputPortIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(new ProductRemovalContainerModule());
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        ['ProductRemovalService', ProductRemovalService, ProductRemovalService],
        [
          'ProductVariantRemovalService',
          ProductVariantRemovalService,
          ProductVariantRemovalService,
        ],
        [
          'productEventOutputPortIdentifier',
          productEventOutputPortIdentifier,
          ProductEventCqrsAdapter,
        ],
        [
          'productPersistenceOutputPortIdentifier',
          productPersistenceOutputPortIdentifier,
          ProductPersistencePrismaAdapter,
        ],
        [
          'productVariantPersistenceOutputPortIdentifier',
          productVariantPersistenceOutputPortIdentifier,
          ProductVariantPersistencePrismaAdapter,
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
