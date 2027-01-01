import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { type CartShippingOption } from '../../domain/models/CartShippingOption.js';

export class CartShippingOptionFixtures {
  public static get any(): CartShippingOption {
    return {
      amount: { decimals: 2, value: 495n },
      currencyCode: 'eur',
      id: ShippingOptionFixtures.any.id,
      name: ShippingOptionFixtures.any.name,
      shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
    };
  }
}
