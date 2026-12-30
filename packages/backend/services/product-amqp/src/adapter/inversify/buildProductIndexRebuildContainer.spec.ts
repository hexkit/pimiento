import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { IndexedProductSynchronizationInputPort } from '@pimiento/backend-product-application';
import { type Container } from 'inversify';

import { buildProductIndexRebuildContainer } from './buildProductIndexRebuildContainer.js';

describe(buildProductIndexRebuildContainer, () => {
  describe('when called', () => {
    let container: Container;

    beforeAll(async () => {
      container = await buildProductIndexRebuildContainer();
    });

    afterAll(async () => {
      await container.unbindAllAsync();
    });

    it('should bind IndexedProductSynchronizationInputPort', () => {
      expect(
        container.get(IndexedProductSynchronizationInputPort),
      ).toBeInstanceOf(IndexedProductSynchronizationInputPort);
    });
  });
});
