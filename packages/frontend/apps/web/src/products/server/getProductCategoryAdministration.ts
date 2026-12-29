import 'server-only';

import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';

import { combineHttpApiResults } from '../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { listTaxClasses } from '../../taxes/server/listTaxClasses.ts';
import { type ProductCategoryAdministration } from '../models/ProductCategoryAdministration.ts';
import { listProductCategories } from './listProductCategories.ts';

type ProductCategoryAdministrationValues = [ProductCategory[], TaxClass[]];

export async function getProductCategoryAdministration(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<ProductCategoryAdministration>> {
  const result: HttpApiResult<ProductCategoryAdministrationValues> =
    combineHttpApiResults<ProductCategoryAdministrationValues>(
      await Promise.all([
        listProductCategories(accessToken, storeId),
        listTaxClasses(accessToken, storeId),
      ]),
    );

  if (!result.isSuccess) {
    return result;
  }

  const [categories, taxClasses]: ProductCategoryAdministrationValues =
    result.value;

  return { isSuccess: true, value: { categories, taxClasses } };
}
