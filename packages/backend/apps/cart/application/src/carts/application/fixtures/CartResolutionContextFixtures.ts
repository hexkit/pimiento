import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { type CartResolutionContext } from '../../domain/models/CartResolutionContext.js';

export class CartResolutionContextFixtures {
  public static get any(): CartResolutionContext {
    return {
      catalogItems: CatalogItemsFixtures.any,
      coveringServiceZoneIds: new Set<string>([
        ShippingOptionFixtures.any.serviceZoneId,
      ]),
      currency: PriceFixtures.anyCurrency,
      pricesByPriceSetId: new Map<string, Price[]>([
        [
          PriceFixtures.ofProductVariant.priceSetId,
          [PriceFixtures.ofProductVariant],
        ],
        [
          PriceFixtures.ofShippingOption.priceSetId,
          [PriceFixtures.ofShippingOption],
        ],
      ]),
      shippingOptionById: new Map<string, ShippingOption>([
        [ShippingOptionFixtures.any.id, ShippingOptionFixtures.any],
      ]),
    };
  }
}
