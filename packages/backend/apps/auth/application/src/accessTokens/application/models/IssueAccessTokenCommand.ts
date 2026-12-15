import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.accessToken.issue',
})
export class IssueAccessTokenCommand {
  public readonly credentialVersion: number;
  public readonly expiresAt: Date;
  public readonly token: string;
  public readonly userId: string;

  constructor(
    userId: string,
    credentialVersion: number,
    token: string,
    expiresAt: Date,
  ) {
    this.credentialVersion = credentialVersion;
    this.expiresAt = expiresAt;
    this.token = token;
    this.userId = userId;
  }
}
