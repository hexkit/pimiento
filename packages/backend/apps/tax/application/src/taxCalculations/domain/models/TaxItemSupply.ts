import { type TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';

interface TaxDeliverySupply {
  deliveryId: string;
  type: TaxSupplyKind.delivery;
}

interface TaxOnSiteSupply {
  address: TaxAddress;
  type: TaxSupplyKind.onSite;
}

interface TaxRemoteSupply {
  type: TaxSupplyKind.remote;
}

export type TaxItemSupply =
  | TaxDeliverySupply
  | TaxOnSiteSupply
  | TaxRemoteSupply;
