import { TaxBuyerKind } from '@pimiento/backend-tax-application';
import { TaxBuyerKind as TaxBuyerKindMessage } from '@pimiento/backend-tax-grpc';

export const TAX_BUYER_KIND_MESSAGES: Readonly<
  Record<TaxBuyerKind, TaxBuyerKindMessage>
> = {
  [TaxBuyerKind.business]: TaxBuyerKindMessage.TAX_BUYER_KIND_BUSINESS,
  [TaxBuyerKind.consumer]: TaxBuyerKindMessage.TAX_BUYER_KIND_CONSUMER,
};
