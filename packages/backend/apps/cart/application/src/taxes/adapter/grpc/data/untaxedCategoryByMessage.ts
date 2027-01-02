import { UntaxedCategory as UntaxedCategoryMessage } from '@pimiento/backend-tax-grpc';

import { UntaxedCategory } from '../../../domain/models/UntaxedCategory.js';

export const UNTAXED_CATEGORY_BY_MESSAGE: ReadonlyMap<
  UntaxedCategoryMessage,
  UntaxedCategory
> = new Map<UntaxedCategoryMessage, UntaxedCategory>([
  [UntaxedCategoryMessage.UNTAXED_CATEGORY_EXEMPT, UntaxedCategory.exempt],
  [UntaxedCategoryMessage.UNTAXED_CATEGORY_EXPORT, UntaxedCategory.export],
  [
    UntaxedCategoryMessage.UNTAXED_CATEGORY_INTRA_COMMUNITY,
    UntaxedCategory.intraCommunity,
  ],
  [
    UntaxedCategoryMessage.UNTAXED_CATEGORY_OUT_OF_SCOPE,
    UntaxedCategory.outOfScope,
  ],
  [
    UntaxedCategoryMessage.UNTAXED_CATEGORY_REVERSE_CHARGE,
    UntaxedCategory.reverseCharge,
  ],
  [
    UntaxedCategoryMessage.UNTAXED_CATEGORY_ZERO_RATED,
    UntaxedCategory.zeroRated,
  ],
]);
