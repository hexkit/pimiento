import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.verifyEmail',
})
export class VerifyEmailCommand {
  public readonly token: string;

  constructor(token: string) {
    this.token = token;
  }
}
