import { type TaxAttributeCondition } from '@pimiento/backend-tax-grpc';

export function buildOneOfTextsTest(
  ...values: string[]
): NonNullable<TaxAttributeCondition['test']> {
  return { $case: 'text', text: { negated: false, values } };
}
