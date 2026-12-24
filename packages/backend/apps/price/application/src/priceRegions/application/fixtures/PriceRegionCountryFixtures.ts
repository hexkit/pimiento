import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';

export class PriceRegionCountryFixtures {
  public static get any(): PriceRegionCountry {
    const fixture: PriceRegionCountry = {
      countryCode: 'ES',
      id: '90000000-0000-4000-8000-000000000001',
      regionId: '80000000-0000-4000-8000-000000000001',
    };

    return fixture;
  }

  public static get withCountryCodeFr(): PriceRegionCountry {
    const fixture: PriceRegionCountry = {
      ...PriceRegionCountryFixtures.any,
      countryCode: 'FR',
      id: '90000000-0000-4000-8000-000000000002',
    };

    return fixture;
  }

  public static get withCountryCodeUnassigned(): PriceRegionCountry {
    const fixture: PriceRegionCountry = {
      ...PriceRegionCountryFixtures.any,
      countryCode: 'XX',
    };

    return fixture;
  }
}
