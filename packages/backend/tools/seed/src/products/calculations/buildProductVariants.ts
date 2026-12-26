import {
  type CreateProductVariant,
  type ProductOption,
  type ProductOptionValue,
} from '@pimiento/backend-product-grpc';

import { buildPrices } from '../../prices/calculations/buildPrices.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { type SeedProduct } from '../models/SeedProduct.js';
import { type SeedProductOption } from '../models/SeedProductOption.js';
import { buildCombinations } from './buildCombinations.js';
import { findOptionValues } from './findOptionValues.js';

const NOT_SKU_CHARACTERS_PATTERN: RegExp = /[^A-Z0-9]+/g;
const SKU_SEPARATOR: string = '-';
const TITLE_SEPARATOR: string = ' / ';
const TITLE_WITHOUT_OPTIONS: string = 'Default';

function buildSkuPart(value: string): string {
  return value.toUpperCase().replace(NOT_SKU_CHARACTERS_PATTERN, '');
}

export function buildProductVariants(
  seedProduct: SeedProduct,
  productOptions: readonly ProductOption[],
): CreateProductVariant[] {
  const optionByTitle: ReadonlyMap<string, ProductOption> = new Map(
    productOptions.map((option: ProductOption): [string, ProductOption] => [
      option.title,
      option,
    ]),
  );

  const combinations: ProductOptionValue[][] = buildCombinations(
    [...seedProduct.sharedOptions, ...seedProduct.exclusiveOptions].map(
      ({ title, values }: SeedProductOption): ProductOptionValue[] =>
        findOptionValues(requireReference(optionByTitle, title), values),
    ),
  );

  return combinations.map(
    (combination: ProductOptionValue[], rank: number): CreateProductVariant => {
      const values: string[] = combination.map(
        ({ value }: ProductOptionValue): string => value,
      );

      return {
        imageIds: [],
        optionValueIds: combination.map(
          ({ id }: ProductOptionValue): string => id,
        ),
        priceSet: { prices: buildPrices(seedProduct.centsByCurrency) },
        rank,
        sku: [seedProduct.skuPrefix, ...values.map(buildSkuPart)].join(
          SKU_SEPARATOR,
        ),
        title:
          values.length === 0
            ? TITLE_WITHOUT_OPTIONS
            : values.join(TITLE_SEPARATOR),
      };
    },
  );
}
