import {
  type TaxAttributeTest,
  type TaxBuyerKind,
  type TaxCondition,
  type TaxDecimal,
  type TaxPlace,
  type TaxSupplyKind,
} from '@pimiento/backend-http';

import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { describeTaxAmount } from './describeTaxAmount.ts';
import { describeTaxNumberRange } from './describeTaxNumberRange.ts';
import { findTaxItemNames } from './findTaxItemNames.ts';
import { joinAlternatives } from './joinAlternatives.ts';

const BUYER_KIND_WORDS: Readonly<Record<TaxBuyerKind, string>> = {
  business: 'a business',
  consumer: 'a consumer',
};

const PLACE_WORDS: Readonly<Record<TaxPlace, string>> = {
  buyer: 'the buyer',
  destination: 'the delivery address',
  origin: 'the address it is sent from',
  seller: 'the store',
};

const SUPPLY_KIND_WORDS: Readonly<Record<TaxSupplyKind, string>> = {
  delivery: 'delivered',
  'on-site': 'handed over or done at a place',
  remote: 'supplied at a distance',
};

function describeTaxAttributeTest(test: TaxAttributeTest): string {
  switch (test.type) {
    case 'flag':
      return `is ${test.flag ? 'yes' : 'no'}`;
    case 'number':
      return `is ${describeTaxNumberRange(test.range, formatPriceAmount)}`;
    case 'presence':
      return test.isPresent ? 'is known' : 'is not known';
    case 'text':
      return `is ${test.isNegated ? 'not ' : ''}${joinAlternatives(
        test.values.map((value: string): string => `“${value}”`),
      )}`;
  }
}

export function describeTaxCondition(
  condition: TaxCondition,
  taxZones: readonly TaxItem[],
): string {
  switch (condition.type) {
    case 'attribute':
      return `“${condition.key}” of the ${condition.subject === 'line' ? 'item' : 'buyer'} ${describeTaxAttributeTest(condition.test)}`;
    case 'buyer-kind':
      return `the buyer is ${BUYER_KIND_WORDS[condition.buyerKind]}`;
    case 'order-amount':
      return `the order is ${describeTaxNumberRange(
        condition.range,
        (amount: TaxDecimal): string =>
          describeTaxAmount(amount, condition.currencyCode),
      )}`;
    case 'place':
      return `${PLACE_WORDS[condition.place]} is ${condition.isNegated ? 'not ' : ''}in ${joinAlternatives(
        findTaxItemNames(taxZones, condition.taxZoneIds),
      )}`;
    case 'same-place':
      return `${PLACE_WORDS[condition.firstPlace]} and ${PLACE_WORDS[condition.secondPlace]} are in ${condition.isNegated ? 'different' : 'the same'} ${condition.isNegated ? (condition.level === 'country' ? 'countries' : 'provinces') : condition.level}`;
    case 'supply-kind':
      return `it is ${joinAlternatives(
        condition.supplyKinds.map(
          (supplyKind: TaxSupplyKind): string => SUPPLY_KIND_WORDS[supplyKind],
        ),
      )}`;
  }
}
