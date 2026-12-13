import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.authenticateWithOAuth',
})
export class AuthenticateWithOAuthCommand {
  public readonly identityId: string;
  public readonly idToken: string;

  constructor(identityId: string, idToken: string) {
    this.identityId = identityId;
    this.idToken = idToken;
  }
}
