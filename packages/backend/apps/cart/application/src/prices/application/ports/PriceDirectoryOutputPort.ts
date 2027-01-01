import { type ServiceIdentifier } from 'inversify';

import { type Currency } from '../../domain/models/Currency.js';
import { type Price } from '../../domain/models/Price.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';

export const priceDirectoryOutputPortIdentifier: ServiceIdentifier<PriceDirectoryOutputPort> =
  Symbol.for('cart.PriceDirectoryOutputPort');

export interface PriceDirectoryOutputPort {
  findCurrencies(codes: readonly string[], deadline: Date): Promise<Currency[]>;
  /** The countries that a price region of one of the stores has. */
  findPriceRegionCountries(
    countryCodes: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<PriceRegionCountry[]>;
  findPriceRegions(
    ids: readonly string[],
    deadline: Date,
  ): Promise<PriceRegion[]>;
  findPrices(priceSetIds: readonly string[], deadline: Date): Promise<Price[]>;
}
