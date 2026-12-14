export interface OAuthIdTokenClaims {
  email: string | undefined;
  emailVerified: boolean;
  expiresAt: number;
  issuer: string;
  nonce: string | undefined;
  subject: string;
}
