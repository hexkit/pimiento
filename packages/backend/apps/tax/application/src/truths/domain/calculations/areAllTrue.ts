import { type Truth } from '../models/Truth.js';
import { isAnyTrue } from './isAnyTrue.js';
import { negateTruth } from './negateTruth.js';

export function areAllTrue<TMissing>(
  truths: readonly Truth<TMissing>[],
): Truth<TMissing> {
  return negateTruth(isAnyTrue(truths.map(negateTruth)));
}
