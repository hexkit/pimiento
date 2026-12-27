import { TaxRoundingMode } from '@pimiento/backend-tax-application';
import { TaxRoundingMode as TaxRoundingModeMessage } from '@pimiento/backend-tax-grpc';

export const TAX_ROUNDING_MODE_MESSAGES: Readonly<
  Record<TaxRoundingMode, TaxRoundingModeMessage>
> = {
  [TaxRoundingMode.down]: TaxRoundingModeMessage.TAX_ROUNDING_MODE_DOWN,
  [TaxRoundingMode.halfEven]:
    TaxRoundingModeMessage.TAX_ROUNDING_MODE_HALF_EVEN,
  [TaxRoundingMode.halfUp]: TaxRoundingModeMessage.TAX_ROUNDING_MODE_HALF_UP,
  [TaxRoundingMode.up]: TaxRoundingModeMessage.TAX_ROUNDING_MODE_UP,
};
