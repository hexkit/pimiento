import { type TaxQuestion } from './TaxQuestion.js';
import { type UnknownTaxAddressField } from './UnknownTaxAddressField.js';
import { type UnknownTaxAttribute } from './UnknownTaxAttribute.js';
import { type UnknownTaxOrderAmount } from './UnknownTaxOrderAmount.js';

export type UnknownTaxFact =
  | TaxQuestion
  | UnknownTaxAddressField
  | UnknownTaxAttribute
  | UnknownTaxOrderAmount;
