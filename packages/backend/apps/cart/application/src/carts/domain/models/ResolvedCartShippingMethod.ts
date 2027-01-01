import { type CartShippingMethod } from './CartShippingMethod.js';
import { type CartShippingMethodIssue } from './CartShippingMethodIssue.js';

export interface ResolvedCartShippingMethod extends CartShippingMethod {
  readonly issues: readonly CartShippingMethodIssue[];
}
