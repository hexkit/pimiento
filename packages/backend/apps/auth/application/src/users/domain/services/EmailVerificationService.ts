import { createHash } from 'node:crypto';

const TOKEN_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;
const TOKEN_LIFETIME_MS: number = 86_400_000;
const TOKEN_HASH_ALGORITHM: string = 'sha256';
const TOKEN_HASH_ENCODING: BufferEncoding = 'hex';

export class EmailVerificationService {
  public expiresAtFrom(issuedAt: Date): Date {
    return new Date(issuedAt.getTime() + TOKEN_LIFETIME_MS);
  }

  public hashToken(token: string): string {
    return createHash(TOKEN_HASH_ALGORITHM)
      .update(token)
      .digest(TOKEN_HASH_ENCODING);
  }

  public isWellFormedToken(token: string): boolean {
    return TOKEN_PATTERN.test(token);
  }
}
