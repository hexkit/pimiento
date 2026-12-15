import { type UserFormFailureCode } from './UserFormFailureCode.ts';

export interface SignUpState {
  email: string;
  failureCode: UserFormFailureCode | undefined;
  isSignedUp: boolean;
}
