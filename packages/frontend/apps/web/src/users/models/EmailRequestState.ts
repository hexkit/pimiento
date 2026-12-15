import { type UserFormFailureCode } from './UserFormFailureCode.ts';

export interface EmailRequestState {
  email: string;
  failureCode: UserFormFailureCode | undefined;
  isSent: boolean;
}
