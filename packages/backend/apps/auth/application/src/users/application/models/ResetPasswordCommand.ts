import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.resetPassword',
})
export class ResetPasswordCommand {
  public readonly password: string;
  public readonly token: string;

  constructor(token: string, password: string) {
    this.password = password;
    this.token = token;
  }
}
