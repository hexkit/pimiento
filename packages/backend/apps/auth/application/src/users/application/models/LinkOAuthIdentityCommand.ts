import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.linkOAuthIdentity',
})
export class LinkOAuthIdentityCommand {
  public readonly identityId: string;
  public readonly idToken: string;
  public readonly userId: string;

  constructor(userId: string, identityId: string, idToken: string) {
    this.identityId = identityId;
    this.idToken = idToken;
    this.userId = userId;
  }
}
