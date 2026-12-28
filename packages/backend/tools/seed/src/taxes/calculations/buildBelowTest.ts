import { type TaxAttributeCondition } from '@pimiento/backend-tax-grpc';

export function buildBelowTest(
  limit: bigint,
): NonNullable<TaxAttributeCondition['test']> {
  return { $case: 'number', number: { to: { decimals: 0, value: limit } } };
}
