import { type LinearFunction } from './LinearFunction.js';
import { type NetAmountRange } from './NetAmountRange.js';

export interface LinearFunctionSegment {
  function: LinearFunction;
  range: NetAmountRange;
}
