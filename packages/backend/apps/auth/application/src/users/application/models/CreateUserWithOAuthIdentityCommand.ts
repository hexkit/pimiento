import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.createWithOAuthIdentity',
})
export class CreateUserWithOAuthIdentityCommand {
  public readonly id: string;
  public readonly identityId: string;
  public readonly idToken: string;
  public readonly roles: readonly string[];

  constructor(
    id: string,
    identityId: string,
    idToken: string,
    roles: readonly string[],
  ) {
    this.id = id;
    this.identityId = identityId;
    this.idToken = idToken;
    this.roles = [...roles];
  }
}
