import { type TaxAttributeCondition } from '@pimiento/backend-tax-grpc';

const HUNDREDTH_DECIMALS: number = 2;
const HUNDREDTHS_PER_UNIT: bigint = 100n;

/** Includes the maximum. The number has up to two decimals. */
export function buildUpToTest(
  maximum: bigint,
): NonNullable<TaxAttributeCondition['test']> {
  return {
    $case: 'number',
    number: {
      to: {
        decimals: HUNDREDTH_DECIMALS,
        value: maximum * HUNDREDTHS_PER_UNIT + 1n,
      },
    },
  };
}
