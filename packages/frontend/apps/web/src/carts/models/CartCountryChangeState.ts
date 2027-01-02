import { type CartChangeFailureCode } from './CartChangeFailureCode.ts';

export interface CartCountryChangeState {
  failureCode: CartChangeFailureCode | undefined;
}
