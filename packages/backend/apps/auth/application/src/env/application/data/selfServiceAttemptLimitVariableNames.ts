import { SelfServiceAttemptAction } from '../../../users/domain/models/SelfServiceAttemptAction.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export const selfServiceAttemptLimitVariableNames: Readonly<
  Record<SelfServiceAttemptAction, keyof ProcessEnvironment>
> = {
  [SelfServiceAttemptAction.emailVerificationByClientAddress]:
    'PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR',
  [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]:
    'PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR',
  [SelfServiceAttemptAction.emailVerificationRequestByEmail]:
    'PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR',
  [SelfServiceAttemptAction.passwordResetByClientAddress]:
    'PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR',
  [SelfServiceAttemptAction.passwordResetRequestByClientAddress]:
    'PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR',
  [SelfServiceAttemptAction.passwordResetRequestByEmail]:
    'PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR',
  [SelfServiceAttemptAction.passwordSignInByEmail]:
    'PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES',
  [SelfServiceAttemptAction.signInByClientAddress]:
    'PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES',
  [SelfServiceAttemptAction.signUpByClientAddress]:
    'PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR',
};
