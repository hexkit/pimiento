import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import {
  type ExistingProductOptionSelection,
  type Product,
  type ProductOptionValue,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { UNKNOWN_STORE_ID } from '../../stores/data/unknownStoreId.js';
import { createProduct } from '../actions/createProduct.js';
import { readProducts } from '../actions/readProducts.js';
import { sendProductOperation } from '../actions/sendProductOperation.js';
import { updateProduct } from '../actions/updateProduct.js';
import { waitForProductShippingProfileRemoval } from '../actions/waitForProductShippingProfileRemoval.js';
import { buildEffectiveTaxClass } from '../calculations/buildEffectiveTaxClass.js';
import {
  createProductOperation,
  deleteProductOperation,
  searchProductsOperation,
  updateProductOperation,
} from '../data/productHttpOperations.js';
import { type ScenarioProduct } from '../models/ScenarioProduct.js';
import { type ScenarioProductOption } from '../models/ScenarioProductOption.js';

const PRODUCT_UPDATED_STATUS: number = 200;

type ProductClassification = Pick<Product, 'categoryIds' | 'tagIds' | 'typeId'>;

function requireProduct(
  world: E2eWorld,
  productAlias: string,
): ScenarioProduct {
  return world.resources.require('product', productAlias);
}

function requireStoreId(world: E2eWorld, storeAlias: string): string {
  return world.resources.require('store', storeAlias).id;
}

function buildProductOptionSelection(
  world: E2eWorld,
  productOptionAlias: string,
): ExistingProductOptionSelection {
  const productOption: ScenarioProductOption = world.resources.require(
    'productOption',
    productOptionAlias,
  );

  const [firstValueId, ...otherValueIds]: string[] = productOption.values.map(
    (value: ProductOptionValue): string => value.id,
  );

  if (firstValueId === undefined) {
    throw new Error(`The product option "${productOptionAlias}" has no values`);
  }

  return {
    optionId: productOption.id,
    valueIds: [firstValueId, ...otherValueIds],
  };
}

function buildProductClassification(
  world: E2eWorld,
  productCategoryAlias: string,
  productTagAlias: string,
  productTypeAlias: string,
): ProductClassification {
  return {
    categoryIds: [
      world.resources.require('productCategory', productCategoryAlias).id,
    ],
    tagIds: [world.resources.require('productTag', productTagAlias).id],
    typeId: world.resources.require('productType', productTypeAlias).id,
  };
}

function readFoundIds(world: E2eWorld, name: string): string[] {
  return requireContractBody(
    world.requireResponse(searchProductsOperation, name),
    'ProductPage',
  ).items.map((product: Product): string => product.id);
}

async function readProductProperties<TKey extends keyof Product>(
  world: E2eWorld,
  name: string,
  productAlias: string,
  key: TKey,
): Promise<Product[TKey][]> {
  return (await readProducts(world, name, productAlias)).map(
    (product: Product): Product[TKey] => product[key],
  );
}

async function readProductClassifications(
  world: E2eWorld,
  name: string,
  productAlias: string,
): Promise<ProductClassification[]> {
  return (await readProducts(world, name, productAlias)).map(
    (product: Product): ProductClassification => ({
      categoryIds: product.categoryIds,
      tagIds: product.tagIds,
      typeId: product.typeId,
    }),
  );
}

Given(
  '{string} created the product {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await createProduct(
      this,
      name,
      productAlias,
      requireStoreId(this, storeAlias),
      { title: productAlias },
    );
  },
);

Given(
  '{string} created the product {string} of the store {string} with the option {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
    productOptionAlias: string,
  ): Promise<void> {
    await createProduct(
      this,
      name,
      productAlias,
      requireStoreId(this, storeAlias),
      {
        options: [buildProductOptionSelection(this, productOptionAlias)],
        title: productAlias,
      },
    );
  },
);

Given(
  '{string} created the product {string} of the store {string} with the shipping profile {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    await createProduct(
      this,
      name,
      productAlias,
      requireStoreId(this, storeAlias),
      {
        shippingProfileId: this.resources.require(
          'shippingProfile',
          shippingProfileAlias,
        ).id,
        title: productAlias,
      },
    );
  },
);

Given(
  '{string} published the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    assertStatus(
      await updateProduct(this, name, productAlias, { status: 'published' }),
      PRODUCT_UPDATED_STATUS,
    );
  },
);

Given(
  '{string} classified the product {string} under the category {string}, the tag {string} and the type {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productCategoryAlias: string,
    productTagAlias: string,
    productTypeAlias: string,
  ): Promise<void> {
    assertStatus(
      await updateProduct(
        this,
        name,
        productAlias,
        buildProductClassification(
          this,
          productCategoryAlias,
          productTagAlias,
          productTypeAlias,
        ),
      ),
      PRODUCT_UPDATED_STATUS,
    );
  },
);

Given(
  '{string} put the product {string} in the categories {string} and {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    firstProductCategoryAlias: string,
    secondProductCategoryAlias: string,
  ): Promise<void> {
    assertStatus(
      await updateProduct(this, name, productAlias, {
        categoryIds: [
          this.resources.require('productCategory', firstProductCategoryAlias)
            .id,
          this.resources.require('productCategory', secondProductCategoryAlias)
            .id,
        ],
      }),
      PRODUCT_UPDATED_STATUS,
    );
  },
);

Given(
  '{string} added the product {string} to the category {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productCategoryAlias: string,
  ): Promise<void> {
    assertStatus(
      await updateProduct(this, name, productAlias, {
        categoryIdsToAdd: [
          this.resources.require('productCategory', productCategoryAlias).id,
        ],
      }),
      PRODUCT_UPDATED_STATUS,
    );
  },
);

When(
  '{string} adds the product {string} to the category {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productCategoryAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, {
      categoryIdsToAdd: [
        this.resources.require('productCategory', productCategoryAlias).id,
      ],
    });
  },
);

When(
  '{string} removes the product {string} from the category {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productCategoryAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, {
      categoryIdsToRemove: [
        this.resources.require('productCategory', productCategoryAlias).id,
      ],
    });
  },
);

When(
  '{string} tags the product {string} as {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productTagAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, {
      tagIdsToAdd: [this.resources.require('productTag', productTagAlias).id],
    });
  },
);

When(
  '{string} removes the tag {string} of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productTagAlias: string,
    productAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, {
      tagIdsToRemove: [
        this.resources.require('productTag', productTagAlias).id,
      ],
    });
  },
);

When(
  '{string} creates the product {string} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productTitle: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOperation, {
      body: { title: productTitle },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the product {string} of the store {string} with the handle {string}',
  async function (
    this: E2eWorld,
    name: string,
    productTitle: string,
    storeAlias: string,
    handle: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOperation, {
      body: { handle, title: productTitle },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the product {string} of the store {string} with the option {string}',
  async function (
    this: E2eWorld,
    name: string,
    productTitle: string,
    storeAlias: string,
    productOptionAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOperation, {
      body: {
        options: [buildProductOptionSelection(this, productOptionAlias)],
        title: productTitle,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the product {string} of the store {string} with the shipping profile {string}',
  async function (
    this: E2eWorld,
    name: string,
    productTitle: string,
    storeAlias: string,
    shippingProfileAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOperation, {
      body: {
        shippingProfileId: this.resources.require(
          'shippingProfile',
          shippingProfileAlias,
        ).id,
        title: productTitle,
      },
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} creates the product {string} of an unknown store',
  async function (
    this: E2eWorld,
    name: string,
    productTitle: string,
  ): Promise<void> {
    await sendProductOperation(this, name, createProductOperation, {
      body: { title: productTitle },
      pathParameters: { storeId: UNKNOWN_STORE_ID },
    });
  },
);

When(
  '{string} classifies the product {string} under the category {string}, the tag {string} and the type {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    productCategoryAlias: string,
    productTagAlias: string,
    productTypeAlias: string,
  ): Promise<void> {
    await updateProduct(
      this,
      name,
      productAlias,
      buildProductClassification(
        this,
        productCategoryAlias,
        productTagAlias,
        productTypeAlias,
      ),
    );
  },
);

When(
  '{string} renames the product {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    newTitle: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { title: newTitle });
  },
);

When(
  '{string} renames the product {string} to {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    newTitle: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, updateProductOperation, {
      body: { title: newTitle },
      pathParameters: {
        productId: requireProduct(this, productAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} changes the handle of the product {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    handle: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { handle });
  },
);

When(
  '{string} takes the product {string} back to draft',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { status: 'draft' });
  },
);

When(
  '{string} publishes the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { status: 'published' });
  },
);

When(
  '{string} describes the product {string} as {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    description: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { description });
  },
);

When(
  '{string} clears the description of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { description: null });
  },
);

When(
  '{string} removes the options of the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    await updateProduct(this, name, productAlias, { options: [] });
  },
);

When(
  '{string} deletes the product {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
  ): Promise<void> {
    const product: ScenarioProduct = requireProduct(this, productAlias);

    await sendProductOperation(this, name, deleteProductOperation, {
      pathParameters: { productId: product.id, storeId: product.storeId },
    });
  },
);

When(
  '{string} deletes the product {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    productAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, deleteProductOperation, {
      pathParameters: {
        productId: requireProduct(this, productAlias).id,
        storeId: requireStoreId(this, storeAlias),
      },
    });
  },
);

When(
  '{string} lists the products of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
    });
  },
);

When(
  '{string} searches the products of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    titleLike: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { titleLike },
    });
  },
);

When(
  '{string} lists the products of the store {string} that are {string} or {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
    firstStatus: string,
    secondStatus: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: { statuses: [firstStatus, secondStatus] },
    });
  },
);

When(
  '{string} reads the products {string} and {string} of the store {string} by their identifiers',
  async function (
    this: E2eWorld,
    name: string,
    firstProductAlias: string,
    secondProductAlias: string,
    storeAlias: string,
  ): Promise<void> {
    await sendProductOperation(this, name, searchProductsOperation, {
      pathParameters: { storeId: requireStoreId(this, storeAlias) },
      query: {
        ids: [
          requireProduct(this, firstProductAlias).id,
          requireProduct(this, secondProductAlias).id,
        ],
      },
    });
  },
);

Then(
  'the product search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstProductAlias: string,
    secondProductAlias: string,
  ): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProduct(this, firstProductAlias).id,
      requireProduct(this, secondProductAlias).id,
    ]);
  },
);

Then(
  'the product search of {string} finds only {string}',
  function (this: E2eWorld, name: string, productAlias: string): void {
    assert.deepEqual(readFoundIds(this, name), [
      requireProduct(this, productAlias).id,
    ]);
  },
);

Then(
  'the product {string} is titled {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    title: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(this, name, productAlias, 'title'),
      [title],
    );
  },
);

Then(
  'the product {string} has the handle {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    handle: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(this, name, productAlias, 'handle'),
      [handle],
    );
  },
);

Then(
  'the product {string} is {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    status: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(this, name, productAlias, 'status'),
      [status],
    );
  },
);

Then(
  'the product {string} is described as {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    description: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(this, name, productAlias, 'description'),
      [description],
    );
  },
);

Then(
  'the product {string} has no description for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(this, name, productAlias, 'description'),
      [null],
    );
  },
);

Then(
  'the product {string} is under the category {string}, the tag {string} and the type {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    productCategoryAlias: string,
    productTagAlias: string,
    productTypeAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductClassifications(this, name, productAlias),
      [
        buildProductClassification(
          this,
          productCategoryAlias,
          productTagAlias,
          productTypeAlias,
        ),
      ],
    );
  },
);

Then(
  'the product {string} has no category, tag or type for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductClassifications(this, name, productAlias),
      [{ categoryIds: [], tagIds: [], typeId: null }],
    );
  },
);

Then(
  'the product {string} ships with the shipping profile {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    shippingProfileAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(
        this,
        name,
        productAlias,
        'shippingProfileId',
      ),
      [this.resources.require('shippingProfile', shippingProfileAlias).id],
    );
  },
);

Then(
  'the product {string} soon has no shipping profile for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    name: string,
  ): Promise<void> {
    await waitForProductShippingProfileRemoval(this, name, productAlias);
  },
);

Then(
  'the product {string} is not found by {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(await readProducts(this, name, productAlias), []);
  },
);

Then(
  'the product {string} has the tax class {string} from the category {string} for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    taxClassAlias: string,
    productCategoryAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(
        this,
        name,
        productAlias,
        'effectiveTaxClass',
      ),
      [buildEffectiveTaxClass(this, taxClassAlias, productCategoryAlias)],
    );
  },
);

Then(
  'the product {string} has no tax class for {string}',
  async function (
    this: E2eWorld,
    productAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readProductProperties(
        this,
        name,
        productAlias,
        'effectiveTaxClass',
      ),
      [null],
    );
  },
);
