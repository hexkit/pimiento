import { type CartCountryQuestion } from './CartCountryQuestion.ts';
import { type PendingCartItem } from './PendingCartItem.ts';

export interface PendingCartItemReview {
  item: PendingCartItem;
  question: CartCountryQuestion | undefined;
}
