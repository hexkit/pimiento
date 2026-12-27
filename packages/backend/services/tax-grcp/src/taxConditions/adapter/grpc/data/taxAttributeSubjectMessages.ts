import { TaxAttributeSubject } from '@pimiento/backend-tax-application';
import { TaxAttributeSubject as TaxAttributeSubjectMessage } from '@pimiento/backend-tax-grpc';

export const TAX_ATTRIBUTE_SUBJECT_MESSAGES: Readonly<
  Record<TaxAttributeSubject, TaxAttributeSubjectMessage>
> = {
  [TaxAttributeSubject.buyer]:
    TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_BUYER,
  [TaxAttributeSubject.line]:
    TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_LINE,
};
