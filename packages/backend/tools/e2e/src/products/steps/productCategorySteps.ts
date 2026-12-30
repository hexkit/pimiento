import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type EffectiveTaxClass,
  type ProductCategory,
  type ProductCategoryAncestor,
  type ProductCategoryUpdate,
} from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createProductCategory } from '../actions/createProductCategory.js';
import { readProductCategories } from '../actions/readProductCategories.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import { waitForProductCategoryTaxClassRemoval } from '../actions/waitForProductCategoryTaxClassRemoval.js';
import { buildEffectiveTaxClass } from '../calculations/buildEffectiveTaxClass.js';
import {
  createProductCategoryOperation,
  deleteProductCategoryOperation,
  searchProductCategoriesOperation,
  updateProductCategoryOperation,
} from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { type ScenarioProductCategory } from '../models/ScenarioProductCategory.js';

function requireProductCategory(
  world: E2eWorld,
  productCategoryAlias: string,
): ScenarioProductCategory {
  return world.resources.require('productCategory', productCategoryAlias);
}

function requireTaxClassId(world: E2eWorld, taxClassAlias: string): string {
  return world.resources.require('taxClass', taxClassAlias).id;
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function readFoundIds(world: E2eWorld, name: string): string[] {
  return requireContractBody(
    world.requireResponse(searchProductCategoriesOperation, name),
    'ProductCategoryPage',
  ).items.map((productCategory: ProductCategory): string => productCategory.id);
}

async function sendProductCategoryUpdate(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
  productCategoryUpdate: ProductCategoryUpdate,
): Promise<void> {
  const productCategory: ScenarioProductCategory = requireProductCategory(
    world,
    productCategoryAlias,
  );

  await sendProductOperation(world, name, updateProductCategoryOperation, {
    body: productCategoryUpdate,
    pathParameters: {
      productCategoryId: productCategory.id,
      storeId: productCategory.storeId,
    },
  });
}

async function readParentCategoryIds(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
): Promise<(string | null)[]> {
  return (await readProductCategories(world, name, productCategoryAlias)).map(
    (productCategory: ProductCategory): string | null =>
      productCategory.parentCategoryId,
  );
}

async function readEffectiveTaxClasses(
  world: E2eWorld,
  name: string,
  productCategoryAlias: string,
): Promise<(EffectiveTaxClass | null)[]> {
  return (await readProductCategories(world, name, productCategoryAlias)).map(
    (productCategory: ProductCategory): EffectiveTaxClass | null =>
      productCategory.effectiveTaxClass,
  );
}

Given(
  '{string} created the product category {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createProductCategory(
      this,
      name,
      productCategoryAlias,
      requireStoreId(this, storeAlias),
      { name: productCategoryAlias },
    );
  },
);

Given(
  '{string} created the product category {string} of the store {string} under {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    storeAlias: string,
    parentAlias: string,
  ): Promise<void> {
    await createProductCategory(
      this,
      name,
      productCategoryAlias,
      requireStoreId(this, storeAlias),
      {
        name: productCategoryAlias,
        parentCategoryId: requireProductCategory(this, parentAlias).id,
      },
    );
  },
);

Given(
  '{string} created the product category {string} of the store {string} with the tax class {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    storeAlias: string,
    taxClassAlias: string,
  ): Promise<void> {
    await createProductCategory(
      this,
      name,
      productCategoryAlias,
      requireStoreId(this, storeAlias),
      {
        name: productCategoryAlias,
        taxClassId: requireTaxClassId(this, taxClassAlias),
      },
    );
  },
);

When(
  '{string} creates the product category {string} of the store {string} with the tax class {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryName: string,
    storeAlias: string,
    taxClassAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductCategoryOperation, {
      body: {
        name: productCategoryName,
        taxClassId: requireTaxClassId(this, taxClassAlias),
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} sets the tax class of the product category {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    taxClassAlias: string,
  ): Promise<void> {
    await sendProductCategoryUpdate(this, name, productCategoryAlias, {
      taxClassId: requireTaxClassId(this, taxClassAlias),
    });
  },
);

When(
  '{string} clears the tax class of the product category {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
  ): Promise<void> {
    await sendProductCategoryUpdate(this, name, productCategoryAlias, {
      taxClassId: null,
    });
  },
);

When(
  '{string} creates the product category {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryName: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductCategoryOperation, {
      body: { name: productCategoryName },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the product category {string} of the store {string} under {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryName: string,
    storeAlias: string,
    parentAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductCategoryOperation, {
      body: {
        name: productCategoryName,
        parentCategoryId: requireProductCategory(this, parentAlias).id,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} renames the product category {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    newName: string,
  ): Promise<void> {
    await sendProductCategoryUpdate(this, name, productCategoryAlias, {
      name: newName,
    });
  },
);

When(
  '{string} moves the product category {string} under {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    parentAlias: string,
  ): Promise<void> {
    await sendProductCategoryUpdate(this, name, productCategoryAlias, {
      parentCategoryId: requireProductCategory(this, parentAlias).id,
    });
  },
);

When(
  '{string} moves the product category {string} to the top',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
  ): Promise<void> {
    await sendProductCategoryUpdate(this, name, productCategoryAlias, {
      parentCategoryId: null,
    });
  },
);

When(
  '{string} deletes the product category {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
  ): Promise<void> {
    const productCategory: ScenarioProductCategory = requireProductCategory(
      this,
      productCategoryAlias,
    );

    await sendProductOperation(this, name, deleteProductCategoryOperation, {
      pathParameters: {
        productCategoryId: productCategory.id,
        storeId: productCategory.storeId,
      },
    });
  },
);

When(
  '{string} deletes the product category {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productCategoryAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, deleteProductCategoryOperation, {
      pathParameters: {
        productCategoryId: requireProductCategory(this, productCategoryAlias)
          .id,
        storeId: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} lists the product categories of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductCategoriesOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} searches the product categories of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductCategoriesOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { nameLike },
    });
  },
);

When(
  '{string} searches the product categories of the store {string} by the exact name {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    productCategoryName: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductCategoriesOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { name: productCategoryName },
    });
  },
);

When(
  '{string} lists the product categories under {string}',
  async function (
    this: E2eWorld,
    name: string,
    parentCategoryAlias: string,
  ): Promise<void> {
    const parentCategory: ScenarioProductCategory = requireProductCategory(
      this,
      parentCategoryAlias,
    );

    await sendProductOperation(this, name, searchProductCategoriesOperation, {
      pathParameters: { storeId: parentCategory.storeId },
      query: { parentCategoryIds: parentCategory.id },
    });
  },
);

When(
  '{string} lists the product categories of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = this.resources.require(
      'product',
      productAlias,
    );

    await sendProductOperation(this, name, searchProductCategoriesOperation, {
      pathParameters: { storeId: product.storeId },
      query: { productIds: product.id },
    });
  },
);

Then(
  'the product category search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstProductCategoryAlias: string,
    secondProductCategoryAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductCategory(this, firstProductCategoryAlias).id,
      requireProductCategory(this, secondProductCategoryAlias).id,
    ]);
  },
);

Then(
  'the product category search of {string} finds only {string}',
  function (this: E2eWorld, name: string, productCategoryAlias: string): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProductCategory(this, productCategoryAlias).id,
    ]);
  },
);

Then(
  'the product category {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    productCategoryName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductCategories(this, name, productCategoryAlias)).map(
        (productCategory: ProductCategory): string => productCategory.name,
      ),
      [productCategoryName],
    );
  },
);

Then(
  'the product category {string} has the path {string} for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    ancestorAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readProductCategories(this, name, productCategoryAlias)).map(
        (productCategory: ProductCategory): ProductCategoryAncestor[] =>
          productCategory.ancestors,
      ),
      [
        [
          {
            id: requireProductCategory(this, ancestorAlias).id,
            name: ancestorAlias,
          },
        ],
      ],
    );
  },
);

Then(
  'the product category {string} is under {string} for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    parentAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readParentCategoryIds(this, name, productCategoryAlias),
      [requireProductCategory(this, parentAlias).id],
    );
  },
);

Then(
  'the product category {string} is at the top for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readParentCategoryIds(this, name, productCategoryAlias),
      [null],
    );
  },
);

Then(
  'the product category {string} is not found by {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductCategories(this, name, productCategoryAlias),
      [],
    );
  },
);

Then(
  'the product category {string} has the tax class {string} from {string} for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    taxClassAlias: string,
    sourceAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readEffectiveTaxClasses(this, name, productCategoryAlias),
      [buildEffectiveTaxClass(this, taxClassAlias, sourceAlias)],
    );
  },
);

Then(
  'the product category {string} has no tax class for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readEffectiveTaxClasses(this, name, productCategoryAlias),
      [null],
    );
  },
);

Then(
  'the product category {string} soon has no tax class of its own for {string}',
  async function (
    this: E2eWorld,
    productCategoryAlias: string,
    name: string,
  ): Promise<void> {
    await waitForProductCategoryTaxClassRemoval(
      this,
      name,
      productCategoryAlias,
    );
  },
);
