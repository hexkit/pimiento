import { type UserFormFailureCode } from './UserFormFailureCode.ts';

export interface SignOutState {
  failureCode: UserFormFailureCode | undefined;
}
