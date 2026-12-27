import { beforeAll, describe, expect, it } from 'vitest';

import {
  TaxRoundingLevel,
  TaxRoundingMode,
} from '@pimiento/backend-tax-application';
import {
  TaxRoundingLevel as TaxRoundingLevelMessage,
  type TaxRounding as TaxRoundingMessage,
  TaxRoundingMode as TaxRoundingModeMessage,
} from '@pimiento/backend-tax-grpc';

import { readTaxRounding } from './readTaxRounding.js';

describe(readTaxRounding, () => {
  describe.each<[string, TaxRoundingMessage, unknown]>([
    [
      'a level and a mode',
      {
        level: TaxRoundingLevelMessage.TAX_ROUNDING_LEVEL_LINE,
        mode: TaxRoundingModeMessage.TAX_ROUNDING_MODE_HALF_EVEN,
      },
      { level: TaxRoundingLevel.line, mode: TaxRoundingMode.halfEven },
    ],
  ])(
    'having %s',
    (_: string, messageFixture: TaxRoundingMessage, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRounding(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
