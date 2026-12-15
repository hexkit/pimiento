import { type UserFormFailureCode } from './UserFormFailureCode.ts';

export interface PasswordResetState {
  failureCode: UserFormFailureCode | undefined;
  isReset: boolean;
}
