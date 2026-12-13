import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      databaseUrl: 'postgres://localhost:5432/auth',
      grpcHost: '127.0.0.1',
      grpcPort: '50053',
      oauthIssuers: [],
      redisUrl: 'redis://localhost:6379',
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
