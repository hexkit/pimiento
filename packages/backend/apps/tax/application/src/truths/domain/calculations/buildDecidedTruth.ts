import { type DecidedTruth } from '../models/DecidedTruth.js';

export function buildDecidedTruth(holds: boolean): DecidedTruth {
  return { holds, isDecided: true };
}
