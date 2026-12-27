import { type UnknownTaxAddressField } from './UnknownTaxAddressField.js';
import { type UnknownTaxAttribute } from './UnknownTaxAttribute.js';
import { type UnknownTaxBuyerKind } from './UnknownTaxBuyerKind.js';
import { type UnknownTaxRequirement } from './UnknownTaxRequirement.js';

export type MissingTaxInput =
  | UnknownTaxAddressField
  | UnknownTaxAttribute
  | UnknownTaxBuyerKind
  | UnknownTaxRequirement;
