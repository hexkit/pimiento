import { type OAuthIssuerConfiguration } from './OAuthIssuerConfiguration.js';

export interface Environment {
  databaseUrl: string;
  grpcHost: string;
  grpcPort: string;
  oauthIssuers: readonly OAuthIssuerConfiguration[];
  redisUrl: string;
}
