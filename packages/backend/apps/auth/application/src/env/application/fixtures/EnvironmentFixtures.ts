import { SelfServiceAttemptAction } from '../../../users/domain/models/SelfServiceAttemptAction.js';
import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      databaseUrl: 'postgres://localhost:5432/auth',
      emailVerificationUrl: 'http://localhost:5173/verify-email',
      grpcHost: '127.0.0.1',
      grpcPort: '50053',
      oauthIssuers: [],
      passwordResetUrl: 'http://localhost:5173/reset-password',
      redisUrl: 'redis://localhost:6379',
      selfServiceAttemptLimits: {
        [SelfServiceAttemptAction.emailVerificationByClientAddress]: undefined,
        [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]:
          undefined,
        [SelfServiceAttemptAction.emailVerificationRequestByEmail]: undefined,
        [SelfServiceAttemptAction.passwordResetByClientAddress]: undefined,
        [SelfServiceAttemptAction.passwordResetRequestByClientAddress]:
          undefined,
        [SelfServiceAttemptAction.passwordResetRequestByEmail]: undefined,
        [SelfServiceAttemptAction.passwordSignInByEmail]: undefined,
        [SelfServiceAttemptAction.signInByClientAddress]: undefined,
        [SelfServiceAttemptAction.signUpByClientAddress]: undefined,
      },
    };

    return fixture;
  }

  public static get withSelfServiceAttemptLimits(): Environment {
    const fixture: Environment = {
      ...EnvironmentFixtures.any,
      selfServiceAttemptLimits: {
        [SelfServiceAttemptAction.emailVerificationByClientAddress]: 30,
        [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]: 10,
        [SelfServiceAttemptAction.emailVerificationRequestByEmail]: 3,
        [SelfServiceAttemptAction.passwordResetByClientAddress]: 31,
        [SelfServiceAttemptAction.passwordResetRequestByClientAddress]: 11,
        [SelfServiceAttemptAction.passwordResetRequestByEmail]: 4,
        [SelfServiceAttemptAction.passwordSignInByEmail]: 12,
        [SelfServiceAttemptAction.signInByClientAddress]: 50,
        [SelfServiceAttemptAction.signUpByClientAddress]: 13,
      },
    };

    return fixture;
  }

  public static get withOAuthIssuerGoogle(): Environment {
    const fixture: Environment = {
      ...EnvironmentFixtures.any,
      oauthIssuers: [
        {
          clientId: 'our-client',
          issuer: 'https://accounts.google.com',
        },
      ],
    };

    return fixture;
  }
}
