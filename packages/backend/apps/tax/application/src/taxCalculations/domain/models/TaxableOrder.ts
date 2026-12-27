import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { type TaxableDelivery } from './TaxableDelivery.js';
import { type TaxableItem } from './TaxableItem.js';
import { type TaxBuyer } from './TaxBuyer.js';
import { type TaxRequirementAnswer } from './TaxRequirementAnswer.js';

export interface TaxableOrder {
  buyer: TaxBuyer;
  currencyCode: string;
  currencyDecimals: number;
  deliveries: readonly TaxableDelivery[];
  items: readonly TaxableItem[];
  requirementAnswers: readonly TaxRequirementAnswer[];
  sellerAddress: TaxAddress;
  taxableOn: string;
}
