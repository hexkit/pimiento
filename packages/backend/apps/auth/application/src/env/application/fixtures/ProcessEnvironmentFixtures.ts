import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_AUTH_DATABASE_URL: 'postgres://localhost:5432/auth',
      PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_EMAIL_VERIFICATION_URL:
        'http://localhost:5173/verify-email',
      PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
      PIMIENTO_AUTH_GRPC_PORT: '50053',
      PIMIENTO_AUTH_OAUTH_ISSUERS: '',
      PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR:
        undefined,
      PIMIENTO_AUTH_PASSWORD_RESET_URL: 'http://localhost:5173/reset-password',
      PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES:
        undefined,
      PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
      PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES:
        undefined,
      PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR: undefined,
    };

    return fixture;
  }

  public static get withSelfServiceAttemptLimits(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      ...ProcessEnvironmentFixtures.any,
      PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        '30',
      PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        '10',
      PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR: '3',
      PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR: '31',
      PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
        '11',
      PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR: '4',
      PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES: '12',
      PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES: '50',
      PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR: '13',
    };

    return fixture;
  }

  public static get withOAuthIssuerGoogle(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      ...ProcessEnvironmentFixtures.any,
      PIMIENTO_AUTH_OAUTH_ISSUERS: 'https://accounts.google.com|our-client',
    };

    return fixture;
  }
}
