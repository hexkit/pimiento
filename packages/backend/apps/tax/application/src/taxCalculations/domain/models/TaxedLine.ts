import { type MissingTaxInput } from './MissingTaxInput.js';
import { type TaxedLineSubject } from './TaxedLineSubject.js';
import { type TaxOption } from './TaxOption.js';

/** Either options or missing inputs has entries, never both. */
export interface TaxedLine {
  missingInputs: readonly MissingTaxInput[];
  options: readonly TaxOption[];
  subject: TaxedLineSubject;
}
