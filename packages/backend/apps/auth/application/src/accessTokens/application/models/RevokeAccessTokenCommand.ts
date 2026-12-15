import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.accessToken.revoke',
})
export class RevokeAccessTokenCommand {
  public readonly token: string;

  constructor(token: string) {
    this.token = token;
  }
}
