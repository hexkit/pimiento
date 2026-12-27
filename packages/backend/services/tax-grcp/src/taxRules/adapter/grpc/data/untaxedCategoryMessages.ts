import { UntaxedCategory } from '@pimiento/backend-tax-application';
import { UntaxedCategory as UntaxedCategoryMessage } from '@pimiento/backend-tax-grpc';

export const UNTAXED_CATEGORY_MESSAGES: Readonly<
  Record<UntaxedCategory, UntaxedCategoryMessage>
> = {
  [UntaxedCategory.exempt]: UntaxedCategoryMessage.UNTAXED_CATEGORY_EXEMPT,
  [UntaxedCategory.export]: UntaxedCategoryMessage.UNTAXED_CATEGORY_EXPORT,
  [UntaxedCategory.intraCommunity]:
    UntaxedCategoryMessage.UNTAXED_CATEGORY_INTRA_COMMUNITY,
  [UntaxedCategory.outOfScope]:
    UntaxedCategoryMessage.UNTAXED_CATEGORY_OUT_OF_SCOPE,
  [UntaxedCategory.reverseCharge]:
    UntaxedCategoryMessage.UNTAXED_CATEGORY_REVERSE_CHARGE,
  [UntaxedCategory.zeroRated]:
    UntaxedCategoryMessage.UNTAXED_CATEGORY_ZERO_RATED,
};
