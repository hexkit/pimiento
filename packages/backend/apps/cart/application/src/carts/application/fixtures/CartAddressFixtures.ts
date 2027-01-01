import { type CartAddress } from '../../domain/models/CartAddress.js';

export class CartAddressFixtures {
  public static get any(): CartAddress {
    return {
      address1: 'Calle Mayor 1',
      address2: '3B',
      city: 'Madrid',
      company: 'Pimiento',
      countryCode: 'ES',
      firstName: 'Mina',
      lastName: 'Prieto',
      phone: '+34 600 000 000',
      postalCode: '28013',
      provinceCode: 'M',
    };
  }

  public static get withCountryWithoutProvinces(): CartAddress {
    return {
      ...CartAddressFixtures.withRequiredFieldsOnly,
      city: 'Gibraltar',
      countryCode: 'GI',
      provinceCode: null,
    };
  }

  public static get withRequiredFieldsOnly(): CartAddress {
    return {
      address1: 'Calle Mayor 1',
      address2: null,
      city: 'Madrid',
      company: null,
      countryCode: 'ES',
      firstName: 'Mina',
      lastName: 'Prieto',
      phone: null,
      postalCode: null,
      provinceCode: 'M',
    };
  }
}
