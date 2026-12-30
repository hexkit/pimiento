import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { priceDirectoryOutputPortIdentifier } from '../../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { productPersistenceOutputPortIdentifier } from '../../../../products/application/ports/ProductPersistenceOutputPort.js';
import { productVariantPersistenceOutputPortIdentifier } from '../../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { RebuildIndexedProductsCommandHandler } from '../../../application/handlers/RebuildIndexedProductsCommandHandler.js';
import { SynchronizeIndexedProductsCommandHandler } from '../../../application/handlers/SynchronizeIndexedProductsCommandHandler.js';
import { indexedProductPersistenceOutputPortIdentifier } from '../../../application/ports/IndexedProductPersistenceOutputPort.js';
import { IndexedProductSynchronizationInputPort } from '../../../application/ports/IndexedProductSynchronizationInputPort.js';
import { snapshotVersionOutputPortIdentifier } from '../../../application/ports/SnapshotVersionOutputPort.js';
import { IndexedProductSynchronizationService } from '../../../application/services/IndexedProductSynchronizationService.js';
import { SnapshotVersionPrismaAdapter } from '../../prisma/adapters/SnapshotVersionPrismaAdapter.js';
import { IndexedProductSynchronizationContainerModule } from './IndexedProductSynchronizationContainerModule.js';

const PRISMA_CLIENT_IDENTIFIER: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(IndexedProductSynchronizationContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          commandBusIdentifier,
          PRISMA_CLIENT_IDENTIFIER,
          indexedProductPersistenceOutputPortIdentifier,
          priceDirectoryOutputPortIdentifier,
          productPersistenceOutputPortIdentifier,
          productVariantPersistenceOutputPortIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(new IndexedProductSynchronizationContainerModule());
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'RebuildIndexedProductsCommandHandler',
          RebuildIndexedProductsCommandHandler,
          RebuildIndexedProductsCommandHandler,
        ],
        [
          'SynchronizeIndexedProductsCommandHandler',
          SynchronizeIndexedProductsCommandHandler,
          SynchronizeIndexedProductsCommandHandler,
        ],
        [
          'IndexedProductSynchronizationInputPort',
          IndexedProductSynchronizationInputPort,
          IndexedProductSynchronizationInputPort,
        ],
        [
          'IndexedProductSynchronizationService',
          IndexedProductSynchronizationService,
          IndexedProductSynchronizationService,
        ],
        [
          'snapshotVersionOutputPortIdentifier',
          snapshotVersionOutputPortIdentifier,
          SnapshotVersionPrismaAdapter,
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
