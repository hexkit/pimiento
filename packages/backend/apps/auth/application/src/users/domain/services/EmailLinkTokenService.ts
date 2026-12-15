import { createHash } from 'node:crypto';

const TOKEN_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;
const PASSWORD_RESET_TOKEN_LIFETIME_MS: number = 3_600_000;
const VERIFICATION_TOKEN_LIFETIME_MS: number = 86_400_000;
const TOKEN_HASH_ALGORITHM: string = 'sha256';
const TOKEN_HASH_ENCODING: BufferEncoding = 'hex';

export class EmailLinkTokenService {
  public hashToken(token: string): string {
    return createHash(TOKEN_HASH_ALGORITHM)
      .update(token)
      .digest(TOKEN_HASH_ENCODING);
  }

  public isWellFormedToken(token: string): boolean {
    return TOKEN_PATTERN.test(token);
  }

  public passwordResetExpiresAtFrom(issuedAt: Date): Date {
    return new Date(issuedAt.getTime() + PASSWORD_RESET_TOKEN_LIFETIME_MS);
  }

  public verificationExpiresAtFrom(issuedAt: Date): Date {
    return new Date(issuedAt.getTime() + VERIFICATION_TOKEN_LIFETIME_MS);
  }
}
