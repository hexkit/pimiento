import { type Truth } from '../models/Truth.js';
import { buildDecidedTruth } from './buildDecidedTruth.js';

export function negateTruth<TMissing>(truth: Truth<TMissing>): Truth<TMissing> {
  return truth.isDecided ? buildDecidedTruth(!truth.holds) : truth;
}
