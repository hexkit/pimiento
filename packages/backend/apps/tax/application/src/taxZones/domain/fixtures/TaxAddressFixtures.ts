import { type TaxAddress } from '../models/TaxAddress.js';

export class TaxAddressFixtures {
  public static get empty(): TaxAddress {
    return {
      city: null,
      countryCode: null,
      postalCode: null,
      provinceCode: null,
    };
  }
}
