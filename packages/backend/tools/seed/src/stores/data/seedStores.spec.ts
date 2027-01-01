import { describe, expect, it } from 'vitest';

import { type SeedFulfillmentSet } from '../../fulfillment/models/SeedFulfillmentSet.js';
import { type SeedServiceZone } from '../../fulfillment/models/SeedServiceZone.js';
import { type SeedShippingOption } from '../../fulfillment/models/SeedShippingOption.js';
import { type SeedStockLocation } from '../../fulfillment/models/SeedStockLocation.js';
import { type SeedProduct } from '../../products/models/SeedProduct.js';
import { type SeedProductCategory } from '../../products/models/SeedProductCategory.js';
import { type SeedProductOption } from '../../products/models/SeedProductOption.js';
import { SEED_USERS } from '../../users/data/seedUsers.js';
import { type SeedUser } from '../../users/models/SeedUser.js';
import { isSeededStoreName } from '../calculations/isSeededStoreName.js';
import { type SeedStore } from '../models/SeedStore.js';
import { SEED_STORES } from './seedStores.js';

function listHandles(categories: readonly SeedProductCategory[]): string[] {
  return categories.flatMap(
    ({ children, handle }: SeedProductCategory): string[] => [
      handle,
      ...listHandles(children),
    ],
  );
}

function listTaxClassNames(
  categories: readonly SeedProductCategory[],
): string[] {
  return categories.flatMap(
    ({ children, taxClassName }: SeedProductCategory): string[] => [
      ...(taxClassName === undefined ? [] : [taxClassName]),
      ...listTaxClassNames(children),
    ],
  );
}

function listOptionValues(options: readonly SeedProductOption[]): string[] {
  return options.flatMap(({ title, values }: SeedProductOption): string[] =>
    values.map((value: string): string => `${title}: ${value}`),
  );
}

function listShippingOptions(store: SeedStore): SeedShippingOption[] {
  return store.fulfillmentSets.flatMap(
    ({ serviceZones }: SeedFulfillmentSet): SeedShippingOption[] =>
      serviceZones.flatMap(
        ({ shippingOptions }: SeedServiceZone): readonly SeedShippingOption[] =>
          shippingOptions,
      ),
  );
}

describe('the seed stores', () => {
  it('should have distinct names', () => {
    expect(
      new Set(SEED_STORES.map(({ name }: SeedStore): string => name)).size,
    ).toBe(SEED_STORES.length);
  });

  describe.each<[string, SeedStore]>(
    SEED_STORES.map((store: SeedStore): [string, SeedStore] => [
      store.name,
      store,
    ]),
  )('having the store %s', (name: string, store: SeedStore) => {
    it('should be in the seed scope, so the next run removes it', () => {
      expect(isSeededStoreName(name)).toBe(true);
    });

    it('should have managers that are seed users', () => {
      expect(
        SEED_USERS.map(({ email }: SeedUser): string => email),
      ).toStrictEqual(expect.arrayContaining([...store.managerEmails]));
    });

    it('should ship with its own shipping profiles', () => {
      expect(store.shippingProfileNames).toStrictEqual(
        expect.arrayContaining([
          ...listShippingOptions(store).map(
            ({ shippingProfileName }: SeedShippingOption): string =>
              shippingProfileName,
          ),
          ...store.catalog.products.map(
            ({ shippingProfileName }: SeedProduct): string =>
              shippingProfileName,
          ),
        ]),
      );
    });

    it('should send its fulfillment sets from its own stock locations', () => {
      expect(
        store.stockLocations.map(({ name }: SeedStockLocation): string => name),
      ).toStrictEqual(
        expect.arrayContaining(
          store.fulfillmentSets.map(
            ({ stockLocationName }: SeedFulfillmentSet): string =>
              stockLocationName,
          ),
        ),
      );
    });

    it('should classify its products with its own categories, tags and types', () => {
      const { categories, products, tags, types } = store.catalog;

      expect(listHandles(categories)).toStrictEqual(
        expect.arrayContaining(
          products.flatMap(
            ({ categoryHandles }: SeedProduct): readonly string[] =>
              categoryHandles,
          ),
        ),
      );
      expect(tags).toStrictEqual(
        expect.arrayContaining(
          products.flatMap(
            (product: SeedProduct): readonly string[] => product.tags,
          ),
        ),
      );
      expect(types).toStrictEqual(
        expect.arrayContaining(
          products.map(({ type }: SeedProduct): string => type),
        ),
      );
    });

    it('should tax its categories with its own tax classes', () => {
      expect(store.taxSetup.classNames).toStrictEqual(
        expect.arrayContaining(listTaxClassNames(store.catalog.categories)),
      );
    });

    it('should offer values of its own shared options', () => {
      expect(listOptionValues(store.catalog.sharedOptions)).toStrictEqual(
        expect.arrayContaining(
          store.catalog.products.flatMap(
            ({ sharedOptions }: SeedProduct): string[] =>
              listOptionValues(sharedOptions),
          ),
        ),
      );
    });

    it('should have products with distinct handles and SKU prefixes', () => {
      const { products } = store.catalog;

      expect(
        new Set(products.map(({ handle }: SeedProduct): string => handle)).size,
      ).toBe(products.length);
      expect(
        new Set(products.map(({ skuPrefix }: SeedProduct): string => skuPrefix))
          .size,
      ).toBe(products.length);
    });
  });
});
