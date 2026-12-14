import { type OAuthIssuerConfiguration } from './OAuthIssuerConfiguration.js';

export interface Environment {
  databaseUrl: string;
  emailVerificationUrl: string;
  grpcHost: string;
  grpcPort: string;
  oauthIssuers: readonly OAuthIssuerConfiguration[];
  passwordResetUrl: string;
  redisUrl: string;
}
