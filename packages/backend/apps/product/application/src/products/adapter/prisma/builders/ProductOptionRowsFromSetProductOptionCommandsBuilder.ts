import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type CreateProductOptionValueCommand } from '../../../../productOptions/application/models/CreateProductOptionValueCommand.js';
import { type CreateExclusiveProductOptionCommand } from '../../../application/models/CreateExclusiveProductOptionCommand.js';
import { type SetProductOptionCommand } from '../../../application/models/SetProductOptionCommand.js';
import { type ProductOptionRows } from '../models/ProductOptionRows.js';

interface OptionOwner {
  productId: string;
  storeId: string;
}

export class ProductOptionRowsFromSetProductOptionCommandsBuilder implements Builder<
  ProductOptionRows,
  [OptionOwner, readonly SetProductOptionCommand[]]
> {
  public build(
    owner: OptionOwner,
    options: readonly SetProductOptionCommand[],
  ): ProductOptionRows {
    const exclusiveOptions: CreateExclusiveProductOptionCommand[] =
      options.filter(
        (
          option: SetProductOptionCommand,
        ): option is CreateExclusiveProductOptionCommand =>
          option.kind === 'exclusive',
      );

    return {
      exclusiveOptions: exclusiveOptions.map(
        (
          option: CreateExclusiveProductOptionCommand,
        ): Prisma.ProductOptionCreateManyInput => ({
          id: option.id,
          is_exclusive: true,
          store_id: owner.storeId,
          title: option.title,
        }),
      ),
      exclusiveOptionValues: exclusiveOptions.flatMap(
        (
          option: CreateExclusiveProductOptionCommand,
        ): Prisma.ProductOptionValueCreateManyInput[] =>
          option.values.map(
            (
              value: CreateProductOptionValueCommand,
              rank: number,
            ): Prisma.ProductOptionValueCreateManyInput => ({
              id: value.id,
              option_id: option.id,
              rank,
              value: value.value,
            }),
          ),
      ),
      productOptions: options.map(
        (
          option: SetProductOptionCommand,
          rank: number,
        ): Prisma.ProductProductOptionCreateManyInput => ({
          option_id: this.#getOptionId(option),
          product_id: owner.productId,
          rank,
        }),
      ),
      productOptionValues: options.flatMap(
        (
          option: SetProductOptionCommand,
        ): Prisma.ProductProductOptionValueCreateManyInput[] =>
          this.#getValueIds(option).map(
            (
              valueId: string,
            ): Prisma.ProductProductOptionValueCreateManyInput => ({
              option_id: this.#getOptionId(option),
              option_value_id: valueId,
              product_id: owner.productId,
            }),
          ),
      ),
    };
  }

  #getOptionId(option: SetProductOptionCommand): string {
    return option.kind === 'exclusive' ? option.id : option.optionId;
  }

  #getValueIds(option: SetProductOptionCommand): readonly string[] {
    return option.kind === 'exclusive'
      ? option.values.map(
          (value: CreateProductOptionValueCommand): string => value.id,
        )
      : option.valueIds;
  }
}
