import 'reflect-metadata';

import { randomBytes } from 'node:crypto';

import { injectable } from 'inversify';

const TOKEN_BYTES: number = 32;

@injectable()
export class EmailVerificationTokenGenerator {
  public generate(): string {
    return randomBytes(TOKEN_BYTES).toString('base64url');
  }
}
