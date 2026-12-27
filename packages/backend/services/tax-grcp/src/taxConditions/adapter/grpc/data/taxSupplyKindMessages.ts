import { TaxSupplyKind } from '@pimiento/backend-tax-application';
import { TaxSupplyKind as TaxSupplyKindMessage } from '@pimiento/backend-tax-grpc';

export const TAX_SUPPLY_KIND_MESSAGES: Readonly<
  Record<TaxSupplyKind, TaxSupplyKindMessage>
> = {
  [TaxSupplyKind.delivery]: TaxSupplyKindMessage.TAX_SUPPLY_KIND_DELIVERY,
  [TaxSupplyKind.onSite]: TaxSupplyKindMessage.TAX_SUPPLY_KIND_ON_SITE,
  [TaxSupplyKind.remote]: TaxSupplyKindMessage.TAX_SUPPLY_KIND_REMOTE,
};
