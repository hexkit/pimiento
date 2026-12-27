import { TaxBracketMode } from '@pimiento/backend-tax-application';
import { TaxBracketMode as TaxBracketModeMessage } from '@pimiento/backend-tax-grpc';

export const TAX_BRACKET_MODE_MESSAGES: Readonly<
  Record<TaxBracketMode, TaxBracketModeMessage>
> = {
  [TaxBracketMode.slice]: TaxBracketModeMessage.TAX_BRACKET_MODE_SLICE,
  [TaxBracketMode.whole]: TaxBracketModeMessage.TAX_BRACKET_MODE_WHOLE,
};
