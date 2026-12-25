import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { ProductCategoryFindQuery } from '../../../productCategories/application/models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../../../productCategories/application/models/ProductCategoryNotFoundError.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../../../productCategories/application/ports/ProductCategoryPersistenceOutputPort.js';
import { type ProductCategory } from '../../../productCategories/domain/models/ProductCategory.js';
import { ProductOptionFindQuery } from '../../../productOptions/application/models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../../../productOptions/application/models/ProductOptionNotFoundError.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { type ProductOption } from '../../../productOptions/domain/models/ProductOption.js';
import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';
import { ProductTagFindQuery } from '../../../productTags/application/models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../../../productTags/application/models/ProductTagNotFoundError.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../../../productTags/application/ports/ProductTagPersistenceOutputPort.js';
import { type ProductTag } from '../../../productTags/domain/models/ProductTag.js';
import { ProductTypeFindQuery } from '../../../productTypes/application/models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../../../productTypes/application/models/ProductTypeNotFoundError.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../../../productTypes/application/ports/ProductTypePersistenceOutputPort.js';
import { type ProductType } from '../../../productTypes/domain/models/ProductType.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ProductRelations } from '../models/ProductRelations.js';
import { type SelectProductOptionCommand } from '../models/SelectProductOptionCommand.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';

@injectable()
export class ProductRelationService {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;
  readonly #productTagPersistenceOutputPort: ProductTagPersistenceOutputPort;
  readonly #productTypePersistenceOutputPort: ProductTypePersistenceOutputPort;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
    @inject(productTagPersistenceOutputPortIdentifier)
    productTagPersistenceOutputPort: ProductTagPersistenceOutputPort,
    @inject(productTypePersistenceOutputPortIdentifier)
    productTypePersistenceOutputPort: ProductTypePersistenceOutputPort,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
    this.#productTagPersistenceOutputPort = productTagPersistenceOutputPort;
    this.#productTypePersistenceOutputPort = productTypePersistenceOutputPort;
  }

  public async assertRelationsOfStore(
    relations: ProductRelations,
  ): Promise<void> {
    await this.#assertCategoriesOfStore(
      relations.storeId,
      relations.categoryIds,
    );
    await this.#assertTagsOfStore(relations.storeId, relations.tagIds);
    await this.#assertTypesOfStore(relations.storeId, relations.typeIds);
    await this.#assertOptionsOfStore(relations);
  }

  async #assertCategoriesOfStore(
    storeId: string,
    ids: readonly string[],
  ): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    if (!ids.every(isUuid)) {
      throw new ProductCategoryNotFoundError();
    }

    const categories: ProductCategory[] =
      await this.#productCategoryPersistenceOutputPort.findMany(
        new ProductCategoryFindQuery({ filters: { ids, storeIds: [storeId] } }),
      );

    if (categories.length < countDistinctIds(ids)) {
      throw new ProductCategoryNotFoundError();
    }
  }

  async #assertOptionsOfStore(relations: ProductRelations): Promise<void> {
    const selections: SelectProductOptionCommand[] = relations.options.filter(
      (option: SetProductOptionCommand): option is SelectProductOptionCommand =>
        option.kind === 'existing',
    );

    if (selections.length === 0) {
      return;
    }

    const ids: string[] = selections.map(
      (selection: SelectProductOptionCommand): string => selection.optionId,
    );

    if (!ids.every(isUuid)) {
      throw new ProductOptionNotFoundError();
    }

    const options: ProductOption[] =
      await this.#productOptionPersistenceOutputPort.findMany(
        new ProductOptionFindQuery({
          filters: { ids, storeIds: [relations.storeId] },
        }),
      );

    if (
      !selections.every((selection: SelectProductOptionCommand): boolean =>
        this.#isSelectable(selection, options, relations.ownedOptionIds),
      )
    ) {
      throw new ProductOptionNotFoundError();
    }
  }

  async #assertTagsOfStore(
    storeId: string,
    ids: readonly string[],
  ): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    if (!ids.every(isUuid)) {
      throw new ProductTagNotFoundError();
    }

    const tags: ProductTag[] =
      await this.#productTagPersistenceOutputPort.findMany(
        new ProductTagFindQuery({ filters: { ids, storeIds: [storeId] } }),
      );

    if (tags.length < countDistinctIds(ids)) {
      throw new ProductTagNotFoundError();
    }
  }

  async #assertTypesOfStore(
    storeId: string,
    ids: readonly string[],
  ): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    if (!ids.every(isUuid)) {
      throw new ProductTypeNotFoundError();
    }

    const types: ProductType[] =
      await this.#productTypePersistenceOutputPort.findMany(
        new ProductTypeFindQuery({ filters: { ids, storeIds: [storeId] } }),
      );

    if (types.length < countDistinctIds(ids)) {
      throw new ProductTypeNotFoundError();
    }
  }

  #isSelectable(
    selection: SelectProductOptionCommand,
    options: readonly ProductOption[],
    ownedOptionIds: readonly string[],
  ): boolean {
    const option: ProductOption | undefined = options.find(
      (option: ProductOption): boolean =>
        option.id === selection.optionId.toLowerCase(),
    );

    if (
      option === undefined ||
      (option.isExclusive && !ownedOptionIds.includes(option.id))
    ) {
      return false;
    }

    const valueIds: string[] = option.values.map(
      (value: ProductOptionValue): string => value.id,
    );

    return selection.valueIds.every((valueId: string): boolean =>
      valueIds.includes(valueId.toLowerCase()),
    );
  }
}
