import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type CartChangeFailureCode } from '../models/CartChangeFailureCode.ts';

const ADDRESS_REMOVAL_NOT_CONFIRMED_MESSAGE: string =
  'Confirm that the shipping address will be removed.';

export function describeCartChangeFailure(code: CartChangeFailureCode): string {
  return code === 'address-removal-not-confirmed'
    ? ADDRESS_REMOVAL_NOT_CONFIRMED_MESSAGE
    : describeHttpApiFailure(code);
}
