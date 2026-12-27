import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactsError } from '../models/UnknownTaxFactsError.js';

export function requireDecided(truth: Truth<UnknownTaxFact>): boolean {
  if (!truth.isDecided) {
    throw new UnknownTaxFactsError(truth.missing);
  }

  return truth.holds;
}
