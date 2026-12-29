import { type TaxAttributeSubject as HttpTaxAttributeSubject } from '@pimiento/backend-http';
import { TaxAttributeSubject } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_ATTRIBUTE_SUBJECT_BY_HTTP_TAX_ATTRIBUTE_SUBJECT: Readonly<
  Record<HttpTaxAttributeSubject, TaxAttributeSubject>
> = {
  buyer: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_BUYER,
  line: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
};
