import { type TaxBracketMode as HttpTaxBracketMode } from '@pimiento/backend-http';
import { TaxBracketMode } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_BRACKET_MODE_BY_HTTP_TAX_BRACKET_MODE: Readonly<
  Record<HttpTaxBracketMode, TaxBracketMode>
> = {
  slice: TaxBracketMode.TAX_BRACKET_MODE_SLICE,
  whole: TaxBracketMode.TAX_BRACKET_MODE_WHOLE,
};
