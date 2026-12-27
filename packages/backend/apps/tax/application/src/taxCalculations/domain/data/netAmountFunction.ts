import { type LinearFunction } from '../models/LinearFunction.js';
import { ONE_FRACTION } from './oneFraction.js';
import { ZERO_FRACTION } from './zeroFraction.js';

export const NET_AMOUNT_FUNCTION: LinearFunction = {
  intercept: ZERO_FRACTION,
  slope: ONE_FRACTION,
};
