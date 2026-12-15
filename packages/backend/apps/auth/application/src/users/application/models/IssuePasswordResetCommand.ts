import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.issuePasswordReset',
})
export class IssuePasswordResetCommand {
  public readonly token: string;
  public readonly userId: string;

  constructor(userId: string, token: string) {
    this.token = token;
    this.userId = userId;
  }
}
