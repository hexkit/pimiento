import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { type CountryCurrency } from '../../../prices/domain/models/CountryCurrency.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { type CatalogItems } from '../../../productCatalog/domain/models/CatalogItems.js';

/** What the other services say about an open cart when it is read. */
export interface CartResolutionContext {
  readonly catalogItems: CatalogItems;
  /** The service zones that cover the shipping address. */
  readonly coveringServiceZoneIds: ReadonlySet<string>;
  /** The currency of the country of the cart, if its store serves it. */
  readonly currency: CountryCurrency | null;
  readonly pricesByPriceSetId: ReadonlyMap<string, readonly Price[]>;
  readonly shippingOptionById: ReadonlyMap<string, ShippingOption>;
}
