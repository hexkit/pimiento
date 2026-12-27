import { type UnknownTaxBuyerKind } from './UnknownTaxBuyerKind.js';
import { type UnknownTaxRequirement } from './UnknownTaxRequirement.js';

/** What has few possible answers, so a calculation can assume each one. */
export type TaxQuestion = UnknownTaxBuyerKind | UnknownTaxRequirement;
