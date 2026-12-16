import { type AccountMailKind } from '../models/AccountMailKind.js';

export const accountMailSubjectByKind: Readonly<
  Record<AccountMailKind, string>
> = {
  emailVerificationMail: 'Verify your email address',
  passwordResetMail: 'Reset your password',
};
