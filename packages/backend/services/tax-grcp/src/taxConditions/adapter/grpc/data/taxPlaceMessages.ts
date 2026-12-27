import { TaxPlace } from '@pimiento/backend-tax-application';
import { TaxPlace as TaxPlaceMessage } from '@pimiento/backend-tax-grpc';

export const TAX_PLACE_MESSAGES: Readonly<Record<TaxPlace, TaxPlaceMessage>> = {
  [TaxPlace.buyer]: TaxPlaceMessage.TAX_PLACE_BUYER,
  [TaxPlace.destination]: TaxPlaceMessage.TAX_PLACE_DESTINATION,
  [TaxPlace.origin]: TaxPlaceMessage.TAX_PLACE_ORIGIN,
  [TaxPlace.seller]: TaxPlaceMessage.TAX_PLACE_SELLER,
};
