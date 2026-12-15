import { type UserFormFailureCode } from './UserFormFailureCode.ts';

export interface SignInState {
  email: string;
  failureCode: UserFormFailureCode | undefined;
}
