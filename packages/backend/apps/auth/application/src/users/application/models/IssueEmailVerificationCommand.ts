import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.issueEmailVerification',
})
export class IssueEmailVerificationCommand {
  public readonly token: string;
  public readonly userId: string;

  constructor(userId: string, token: string) {
    this.token = token;
    this.userId = userId;
  }
}
