import { type SeedTaxRule } from '../models/SeedTaxRule.js';

/** Matches no item, so it goes before the tax rules of the items. */
export const SHIPPING_FOLLOWS_ITEMS_RULE: SeedTaxRule = {
  classNames: [],
  conditions: [],
  name: 'Shipping is taxed like the goods it carries',
  requirementNames: [],
  treatment: { treatment: { $case: 'followItems', followItems: {} } },
};
