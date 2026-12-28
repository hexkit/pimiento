import { type TaxReferences } from '../models/TaxReferences.js';

export class TaxReferencesFixtures {
  public static get any(): TaxReferences {
    const fixture: TaxReferences = {
      classIdByName: new Map([['Books', 'class-id']]),
      requirementIdByName: new Map([['Valid VAT number', 'requirement-id']]),
      zoneIdByName: new Map([['Mainland', 'zone-id']]),
    };

    return fixture;
  }
}
