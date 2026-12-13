export interface OAuthIdTokenClaims {
  email: string | undefined;
  emailVerified: boolean;
  issuer: string;
  subject: string;
}
