import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { SynchronizeIndexedProductsCommand } from '../models/SynchronizeIndexedProductsCommand.js';
import { type IndexedProductSynchronizationService } from '../services/IndexedProductSynchronizationService.js';
import { SynchronizeIndexedProductsCommandHandler } from './SynchronizeIndexedProductsCommandHandler.js';

describe(SynchronizeIndexedProductsCommandHandler, () => {
  let synchronizationServiceMock: Mocked<IndexedProductSynchronizationService>;
  let handler: SynchronizeIndexedProductsCommandHandler;

  beforeAll(() => {
    synchronizationServiceMock = { synchronizeMany: vitest.fn() } as Partial<
      Mocked<IndexedProductSynchronizationService>
    > as Mocked<IndexedProductSynchronizationService>;

    handler = new SynchronizeIndexedProductsCommandHandler(
      synchronizationServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having a malformed id and an id repeated in another letter case', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await handler.handle(
            new SynchronizeIndexedProductsCommand([
              'not-a-uuid',
              IndexedProductFixtures.any.id,
              IndexedProductFixtures.any.id.toUpperCase(),
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should synchronize the id once', () => {
          expect(
            synchronizationServiceMock.synchronizeMany,
          ).toHaveBeenCalledExactlyOnceWith([IndexedProductFixtures.any.id]);
        });
      });
    });
  });
});
