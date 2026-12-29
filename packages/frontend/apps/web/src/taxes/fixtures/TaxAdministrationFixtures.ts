import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { type TaxAdministration } from '../models/TaxAdministration.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { TaxClassFixtures } from './TaxClassFixtures.ts';
import { TaxFixtures } from './TaxFixtures.ts';
import { TaxRequirementFixtures } from './TaxRequirementFixtures.ts';
import { TaxRuleFixtures } from './TaxRuleFixtures.ts';
import { TaxZoneFixtures } from './TaxZoneFixtures.ts';

export class TaxAdministrationFixtures {
  public static get any(): TaxAdministration {
    const fixture: TaxAdministration = {
      choices: TaxAdministrationFixtures.anyChoices,
      tax: TaxFixtures.any,
      taxRules: [TaxRuleFixtures.any],
    };

    return fixture;
  }

  public static get anyChoices(): TaxChoices {
    const fixture: TaxChoices = {
      currencies: [CurrencyFixtures.any],
      taxClasses: [TaxClassFixtures.any],
      taxes: [TaxFixtures.any, TaxFixtures.anyOther],
      taxRequirements: [TaxRequirementFixtures.any],
      taxZones: [TaxZoneFixtures.any],
    };

    return fixture;
  }
}
