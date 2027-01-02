import { type ServiceIdentifier } from 'inversify';

import { type DeliveryAddress } from '../../domain/models/DeliveryAddress.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { type ShippingOptionDeliveryCriteria } from '../models/ShippingOptionDeliveryCriteria.js';

export const fulfillmentDirectoryOutputPortIdentifier: ServiceIdentifier<FulfillmentDirectoryOutputPort> =
  Symbol.for('cart.FulfillmentDirectoryOutputPort');

export interface FulfillmentDirectoryOutputPort {
  /** The service zones of the store that cover the address. */
  findCoveringServiceZoneIds(
    storeId: string,
    address: DeliveryAddress,
    deadline: Date,
  ): Promise<string[]>;
  /** The shipping options that send one of the profiles to one of the zones. */
  findDeliveringShippingOptions(
    criteria: ShippingOptionDeliveryCriteria,
    deadline: Date,
  ): Promise<ShippingOption[]>;
  /** The shipping options with one of the identifiers in one of the stores. */
  findShippingOptions(
    ids: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<ShippingOption[]>;
  /** The stock locations with one of the identifiers in one of the stores. */
  findStockLocations(
    ids: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<StockLocation[]>;
}
