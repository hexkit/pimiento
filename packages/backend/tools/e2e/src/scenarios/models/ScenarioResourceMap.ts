import { type ScenarioStore } from '../../stores/models/ScenarioStore.js';
import { type ScenarioAccountMail } from '../../users/models/ScenarioAccountMail.js';
import { type ScenarioAuthentication } from '../../users/models/ScenarioAuthentication.js';
import { type ScenarioShopper } from '../../users/models/ScenarioShopper.js';

export interface ScenarioResourceMap {
  authentication: ScenarioAuthentication;
  emailVerificationMail: ScenarioAccountMail;
  passwordResetMail: ScenarioAccountMail;
  shopper: ScenarioShopper;
  store: ScenarioStore;
}
