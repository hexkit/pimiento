import { type DecidedTruth } from './DecidedTruth.js';
import { type UndecidedTruth } from './UndecidedTruth.js';

export type Truth<TMissing> = DecidedTruth | UndecidedTruth<TMissing>;
