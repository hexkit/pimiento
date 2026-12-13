import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.setPassword',
})
export class SetUserPasswordCommand {
  public readonly password: string;
  public readonly userId: string;

  constructor(userId: string, password: string) {
    this.password = password;
    this.userId = userId;
  }
}
