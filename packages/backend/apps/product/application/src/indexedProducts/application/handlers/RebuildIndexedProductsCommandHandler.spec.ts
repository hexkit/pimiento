import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import { type ProductPersistenceOutputPort } from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { RebuildIndexedProductsCommand } from '../models/RebuildIndexedProductsCommand.js';
import { type IndexedProductPersistenceOutputPort } from '../ports/IndexedProductPersistenceOutputPort.js';
import { type SnapshotVersionOutputPort } from '../ports/SnapshotVersionOutputPort.js';
import { type IndexedProductSynchronizationService } from '../services/IndexedProductSynchronizationService.js';
import { RebuildIndexedProductsCommandHandler } from './RebuildIndexedProductsCommandHandler.js';

const VERSION_FIXTURE: number = 7;

describe(RebuildIndexedProductsCommandHandler, () => {
  let indexMock: Mocked<IndexedProductPersistenceOutputPort>;
  let productPersistenceMock: Mocked<ProductPersistenceOutputPort>;
  let synchronizationServiceMock: Mocked<IndexedProductSynchronizationService>;
  let versionMock: Mocked<SnapshotVersionOutputPort>;
  let handler: RebuildIndexedProductsCommandHandler;

  beforeAll(() => {
    indexMock = {
      applySnapshot: vitest.fn(),
      deleteOlderThan: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    productPersistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    synchronizationServiceMock = { synchronizeMany: vitest.fn() } as Partial<
      Mocked<IndexedProductSynchronizationService>
    > as Mocked<IndexedProductSynchronizationService>;
    versionMock = { take: vitest.fn() };

    handler = new RebuildIndexedProductsCommandHandler(
      indexMock,
      synchronizationServiceMock,
      productPersistenceMock,
      versionMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      beforeAll(async () => {
        versionMock.take.mockResolvedValueOnce(VERSION_FIXTURE);
        productPersistenceMock.findMany.mockResolvedValueOnce([
          ProductFixtures.any,
        ]);

        await handler.handle(new RebuildIndexedProductsCommand());
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should take the version before reading the products', () => {
        expect(versionMock.take).toHaveBeenCalledBefore(
          productPersistenceMock.findMany,
        );
      });

      it('should find the published products', () => {
        expect(productPersistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
          new ProductFindQuery({
            filters: { statuses: [ProductStatus.published] },
          }),
        );
      });

      it('should synchronize the products', () => {
        expect(
          synchronizationServiceMock.synchronizeMany,
        ).toHaveBeenCalledExactlyOnceWith([ProductFixtures.any.id]);
      });

      it('should delete what the rebuild did not write', () => {
        expect(indexMock.deleteOlderThan).toHaveBeenCalledExactlyOnceWith(
          VERSION_FIXTURE,
        );
        expect(indexMock.deleteOlderThan).toHaveBeenCalledAfter(
          synchronizationServiceMock.synchronizeMany,
        );
      });
    });

    describe('when called, and the synchronization fails', () => {
      let errorFixture: Error;

      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('rejected');
        versionMock.take.mockResolvedValueOnce(VERSION_FIXTURE);
        productPersistenceMock.findMany.mockResolvedValueOnce([
          ProductFixtures.any,
        ]);
        synchronizationServiceMock.synchronizeMany.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await handler.handle(new RebuildIndexedProductsCommand());
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not delete indexed products', () => {
        expect(indexMock.deleteOlderThan).not.toHaveBeenCalled();
      });

      it('should reject with the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
