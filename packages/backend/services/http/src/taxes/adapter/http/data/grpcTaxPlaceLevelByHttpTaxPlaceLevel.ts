import { type TaxPlaceLevel as HttpTaxPlaceLevel } from '@pimiento/backend-http';
import { TaxPlaceLevel } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_PLACE_LEVEL_BY_HTTP_TAX_PLACE_LEVEL: Readonly<
  Record<HttpTaxPlaceLevel, TaxPlaceLevel>
> = {
  country: TaxPlaceLevel.TAX_PLACE_LEVEL_COUNTRY,
  province: TaxPlaceLevel.TAX_PLACE_LEVEL_PROVINCE,
};
