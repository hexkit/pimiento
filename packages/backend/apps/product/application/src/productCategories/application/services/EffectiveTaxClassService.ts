import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { type ClassifiedProduct } from '../../../products/domain/models/ClassifiedProduct.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { findEffectiveTaxClass } from '../../domain/calculations/findEffectiveTaxClass.js';
import { splitMpath } from '../../domain/calculations/splitMpath.js';
import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { type ProductCategoryAncestor } from '../../domain/models/ProductCategoryAncestor.js';
import { type ProductCategoryWithAncestors } from '../../domain/models/ProductCategoryWithAncestors.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';

@injectable()
export class EffectiveTaxClassService {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
  }

  public async classifyProductCategories(
    productCategories: readonly ProductCategory[],
  ): Promise<ProductCategoryWithAncestors[]> {
    const listedProductCategoryById: ReadonlyMap<string, ProductCategory> =
      await this.#findWithAncestors(productCategories);

    return productCategories.map(
      (productCategory: ProductCategory): ProductCategoryWithAncestors => {
        const productCategoryPath: ProductCategory[] = this.#getWithAncestors(
          productCategory.id,
          listedProductCategoryById,
        );

        return {
          ...productCategory,
          ancestors: productCategoryPath
            .filter(
              ({ id }: ProductCategory): boolean => id !== productCategory.id,
            )
            .map(({ id, name }: ProductCategory): ProductCategoryAncestor => ({
              id,
              name,
            })),
          effectiveTaxClass: findEffectiveTaxClass(productCategoryPath),
        };
      },
    );
  }

  public async classifyProducts(
    products: readonly Product[],
  ): Promise<ClassifiedProduct[]> {
    const listedProductCategoryById: ReadonlyMap<string, ProductCategory> =
      await this.#findWithAncestors(
        await this.#findMany(
          products.flatMap((product: Product): string[] => product.categoryIds),
        ),
      );
    const listedProductCategories: ProductCategory[] = [
      ...listedProductCategoryById.values(),
    ];

    return products.map((product: Product): ClassifiedProduct => {
      const productCategories: ReadonlySet<ProductCategory> = new Set(
        product.categoryIds.flatMap((categoryId: string): ProductCategory[] =>
          this.#getWithAncestors(categoryId, listedProductCategoryById),
        ),
      );

      return {
        ...product,
        effectiveTaxClass: findEffectiveTaxClass(
          listedProductCategories.filter(
            (productCategory: ProductCategory): boolean =>
              productCategories.has(productCategory),
          ),
        ),
      };
    });
  }

  async #findMany(ids: readonly string[]): Promise<ProductCategory[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.#productCategoryPersistenceOutputPort.findMany(
      new ProductCategoryFindQuery({ filters: { ids: [...new Set(ids)] } }),
    );
  }

  // Categories and ancestors are read as one list, so they come in the order categories are listed in.
  async #findWithAncestors(
    productCategories: readonly ProductCategory[],
  ): Promise<ReadonlyMap<string, ProductCategory>> {
    const ids: ReadonlySet<string> = new Set(
      productCategories.flatMap((productCategory: ProductCategory): string[] =>
        splitMpath(productCategory.mpath),
      ),
    );
    const hasEveryAncestor: boolean = ids.size === productCategories.length;
    const listedProductCategories: readonly ProductCategory[] = hasEveryAncestor
      ? productCategories
      : await this.#findMany([...ids]);

    return new Map(
      listedProductCategories.map(
        (productCategory: ProductCategory): [string, ProductCategory] => [
          productCategory.id,
          productCategory,
        ],
      ),
    );
  }

  #getWithAncestors(
    id: string,
    productCategoryById: ReadonlyMap<string, ProductCategory>,
  ): ProductCategory[] {
    const productCategory: ProductCategory | undefined =
      productCategoryById.get(id);

    return productCategory === undefined
      ? []
      : splitMpath(productCategory.mpath).flatMap(
          (ancestorId: string): ProductCategory[] => {
            const ancestor: ProductCategory | undefined =
              productCategoryById.get(ancestorId);

            return ancestor === undefined ? [] : [ancestor];
          },
        );
  }
}
