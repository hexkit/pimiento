import { type TaxDecimal } from '@pimiento/backend-http';

import { formatPercentage } from './formatPercentage.ts';

const TRAILING_ZEROS_PATTERN: RegExp = /\.0+$|(\.\d*[1-9])0+$/;

export function describeTaxPercentage(percentage: TaxDecimal): string {
  return `${formatPercentage(percentage).replace(TRAILING_ZEROS_PATTERN, '$1')}%`;
}
