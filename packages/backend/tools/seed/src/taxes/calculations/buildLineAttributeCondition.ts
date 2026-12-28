import {
  type TaxAttributeCondition,
  TaxAttributeSubject,
  type TaxCondition,
} from '@pimiento/backend-tax-grpc';

export function buildLineAttributeCondition(
  key: string,
  test: NonNullable<TaxAttributeCondition['test']>,
): TaxCondition {
  return {
    condition: {
      $case: 'attribute',
      attribute: {
        key,
        subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
        test,
      },
    },
  };
}
