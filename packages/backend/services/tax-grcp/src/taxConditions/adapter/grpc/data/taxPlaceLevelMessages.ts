import { TaxPlaceLevel } from '@pimiento/backend-tax-application';
import { TaxPlaceLevel as TaxPlaceLevelMessage } from '@pimiento/backend-tax-grpc';

export const TAX_PLACE_LEVEL_MESSAGES: Readonly<
  Record<TaxPlaceLevel, TaxPlaceLevelMessage>
> = {
  [TaxPlaceLevel.country]: TaxPlaceLevelMessage.TAX_PLACE_LEVEL_COUNTRY,
  [TaxPlaceLevel.province]: TaxPlaceLevelMessage.TAX_PLACE_LEVEL_PROVINCE,
};
