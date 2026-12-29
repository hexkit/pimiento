import 'server-only';

import { type Product, type TaxClass } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { findTaxClass } from '../../taxes/server/findTaxClass.ts';

export async function findTaxClassOfProduct(
  accessToken: string,
  product: Product,
): Promise<HttpApiResult<TaxClass | undefined>> {
  return product.effectiveTaxClass === null
    ? { isSuccess: true, value: undefined }
    : findTaxClass(
        accessToken,
        product.storeId,
        product.effectiveTaxClass.taxClassId,
      );
}
