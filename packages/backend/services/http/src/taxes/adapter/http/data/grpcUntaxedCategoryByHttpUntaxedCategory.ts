import { type UntaxedCategory as HttpUntaxedCategory } from '@pimiento/backend-http';
import { UntaxedCategory } from '@pimiento/backend-tax-grpc';

export const GRPC_UNTAXED_CATEGORY_BY_HTTP_UNTAXED_CATEGORY: Readonly<
  Record<HttpUntaxedCategory, UntaxedCategory>
> = {
  exempt: UntaxedCategory.UNTAXED_CATEGORY_EXEMPT,
  export: UntaxedCategory.UNTAXED_CATEGORY_EXPORT,
  'intra-community': UntaxedCategory.UNTAXED_CATEGORY_INTRA_COMMUNITY,
  'out-of-scope': UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
  'reverse-charge': UntaxedCategory.UNTAXED_CATEGORY_REVERSE_CHARGE,
  'zero-rated': UntaxedCategory.UNTAXED_CATEGORY_ZERO_RATED,
};
