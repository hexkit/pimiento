import { type SeedTaxSetup } from '../models/SeedTaxSetup.js';
import { CANARY_ISLANDS_TAXES } from './canaryIslandsTaxes.js';
import { CEUTA_AND_MELILLA_TAXES } from './ceutaAndMelillaTaxes.js';
import { SPANISH_TAX_CLASS_NAMES } from './spanishTaxClassNames.js';
import { SPANISH_TAX_REQUIREMENTS } from './spanishTaxRequirements.js';
import { SPANISH_TAX_ZONES } from './spanishTaxZones.js';
import { SPANISH_VAT_TAXES } from './spanishVatTaxes.js';

/** The taxes on goods of Spain, as in force on 27 December 2026. */
export const SPAIN_TAX_SETUP: SeedTaxSetup = {
  classNames: Object.values(SPANISH_TAX_CLASS_NAMES),
  requirements: SPANISH_TAX_REQUIREMENTS,
  taxes: [
    ...SPANISH_VAT_TAXES,
    ...CANARY_ISLANDS_TAXES,
    ...CEUTA_AND_MELILLA_TAXES,
  ],
  zones: SPANISH_TAX_ZONES,
};
