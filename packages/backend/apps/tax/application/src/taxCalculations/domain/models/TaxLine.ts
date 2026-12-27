import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { type Fraction } from './Fraction.js';
import { type TaxAttributes } from './TaxAttributes.js';
import { type TaxLineType } from './TaxLineType.js';

export interface TaxLine {
  addressByPlace: Readonly<Record<TaxPlace, TaxAddress>>;
  amount: Fraction;
  amountIncludesTax: boolean;
  attributes: TaxAttributes;
  /** The items with an amount in the delivery of a shipping charge. */
  followedItems: readonly TaxLine[];
  id: string;
  quantity: Fraction;
  supplyKind: TaxSupplyKind;
  taxClassId: string | null;
  type: TaxLineType;
}
