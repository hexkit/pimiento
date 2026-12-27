import { type TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

export interface TaxBuyerKindAssumption {
  buyerKind: TaxBuyerKind;
  type: UnknownTaxFactType.buyerKind;
}
