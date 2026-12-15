import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type UserFormFailureCode } from '../models/UserFormFailureCode.ts';

const PASSWORD_MISMATCH_MESSAGE: string = 'The two passwords do not match.';

export function describeUserFormFailure(code: UserFormFailureCode): string {
  return code === 'password-mismatch'
    ? PASSWORD_MISMATCH_MESSAGE
    : describeHttpApiFailure(code);
}
