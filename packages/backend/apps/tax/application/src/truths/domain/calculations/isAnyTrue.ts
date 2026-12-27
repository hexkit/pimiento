import { type Truth } from '../models/Truth.js';
import { buildDecidedTruth } from './buildDecidedTruth.js';

export function isAnyTrue<TMissing>(
  truths: readonly Truth<TMissing>[],
): Truth<TMissing> {
  if (
    truths.some(
      (truth: Truth<TMissing>): boolean => truth.isDecided && truth.holds,
    )
  ) {
    return buildDecidedTruth(true);
  }

  const missing: TMissing[] = truths.flatMap(
    (truth: Truth<TMissing>): readonly TMissing[] =>
      truth.isDecided ? [] : truth.missing,
  );

  return missing.length === 0
    ? buildDecidedTruth(false)
    : { isDecided: false, missing };
}
