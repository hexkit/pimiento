import { type TaxPlace as HttpTaxPlace } from '@pimiento/backend-http';
import { TaxPlace } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE: Readonly<
  Record<HttpTaxPlace, TaxPlace>
> = {
  buyer: TaxPlace.TAX_PLACE_BUYER,
  destination: TaxPlace.TAX_PLACE_DESTINATION,
  origin: TaxPlace.TAX_PLACE_ORIGIN,
  seller: TaxPlace.TAX_PLACE_SELLER,
};
