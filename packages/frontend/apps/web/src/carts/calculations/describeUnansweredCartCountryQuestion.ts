import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { describeCartCountryDifference } from './describeCartCountryDifference.ts';

/** For a page that cannot ask any more, because it shows another variant or country. */
export function describeUnansweredCartCountryQuestion(
  { cartCountryCode }: CartCountryQuestion,
  countryCode: string,
  itemName: string,
): string {
  return [
    `${itemName} was not added to your cart.`,
    describeCartCountryDifference(cartCountryCode, countryCode),
    'Add it again if you want to change the country of the cart.',
  ].join(' ');
}
