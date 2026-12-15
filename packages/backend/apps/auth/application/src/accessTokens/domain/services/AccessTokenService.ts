import { createHash } from 'node:crypto';

const ACCESS_TOKEN_LIFETIME_MS: number = 604_800_000;
const TOKEN_HASH_ALGORITHM: string = 'sha256';
const TOKEN_HASH_ENCODING: BufferEncoding = 'hex';
const TOKEN_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;

export class AccessTokenService {
  public expiresAtFrom(issuedAt: Date): Date {
    return new Date(issuedAt.getTime() + ACCESS_TOKEN_LIFETIME_MS);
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
