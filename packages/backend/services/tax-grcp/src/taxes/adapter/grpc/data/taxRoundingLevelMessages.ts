import { TaxRoundingLevel } from '@pimiento/backend-tax-application';
import { TaxRoundingLevel as TaxRoundingLevelMessage } from '@pimiento/backend-tax-grpc';

export const TAX_ROUNDING_LEVEL_MESSAGES: Readonly<
  Record<TaxRoundingLevel, TaxRoundingLevelMessage>
> = {
  [TaxRoundingLevel.line]: TaxRoundingLevelMessage.TAX_ROUNDING_LEVEL_LINE,
  [TaxRoundingLevel.order]: TaxRoundingLevelMessage.TAX_ROUNDING_LEVEL_ORDER,
};
