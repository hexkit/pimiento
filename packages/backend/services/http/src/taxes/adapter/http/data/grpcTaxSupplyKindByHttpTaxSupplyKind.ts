import { type TaxSupplyKind as HttpTaxSupplyKind } from '@pimiento/backend-http';
import { TaxSupplyKind } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_SUPPLY_KIND_BY_HTTP_TAX_SUPPLY_KIND: Readonly<
  Record<HttpTaxSupplyKind, TaxSupplyKind>
> = {
  delivery: TaxSupplyKind.TAX_SUPPLY_KIND_DELIVERY,
  'on-site': TaxSupplyKind.TAX_SUPPLY_KIND_ON_SITE,
  remote: TaxSupplyKind.TAX_SUPPLY_KIND_REMOTE,
};
