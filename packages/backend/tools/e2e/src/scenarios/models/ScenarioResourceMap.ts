import { type ScenarioCurrency } from '../../currencies/models/ScenarioCurrency.js';
import { type ScenarioFulfillmentSet } from '../../fulfillment/models/ScenarioFulfillmentSet.js';
import { type ScenarioGeoZone } from '../../fulfillment/models/ScenarioGeoZone.js';
import { type ScenarioServiceZone } from '../../fulfillment/models/ScenarioServiceZone.js';
import { type ScenarioShippingOption } from '../../fulfillment/models/ScenarioShippingOption.js';
import { type ScenarioShippingProfile } from '../../fulfillment/models/ScenarioShippingProfile.js';
import { type ScenarioPriceRegion } from '../../priceRegions/models/ScenarioPriceRegion.js';
import { type ScenarioStore } from '../../stores/models/ScenarioStore.js';
import { type ScenarioAccountMail } from '../../users/models/ScenarioAccountMail.js';
import { type ScenarioAuthentication } from '../../users/models/ScenarioAuthentication.js';
import { type ScenarioShopper } from '../../users/models/ScenarioShopper.js';

export interface ScenarioResourceMap {
  authentication: ScenarioAuthentication;
  currency: ScenarioCurrency;
  emailVerificationMail: ScenarioAccountMail;
  fulfillmentSet: ScenarioFulfillmentSet;
  geoZone: ScenarioGeoZone;
  passwordResetMail: ScenarioAccountMail;
  priceRegion: ScenarioPriceRegion;
  serviceZone: ScenarioServiceZone;
  shippingOption: ScenarioShippingOption;
  shippingProfile: ScenarioShippingProfile;
  shopper: ScenarioShopper;
  store: ScenarioStore;
}
