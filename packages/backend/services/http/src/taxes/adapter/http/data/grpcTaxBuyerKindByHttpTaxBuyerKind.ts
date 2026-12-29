import { type TaxBuyerKind as HttpTaxBuyerKind } from '@pimiento/backend-http';
import { TaxBuyerKind } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_BUYER_KIND_BY_HTTP_TAX_BUYER_KIND: Readonly<
  Record<HttpTaxBuyerKind, TaxBuyerKind>
> = {
  business: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS,
  consumer: TaxBuyerKind.TAX_BUYER_KIND_CONSUMER,
};
