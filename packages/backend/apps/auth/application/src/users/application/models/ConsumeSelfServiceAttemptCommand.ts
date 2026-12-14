import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';

@Command({
  identifier: 'auth.user.consumeSelfServiceAttempt',
})
export class ConsumeSelfServiceAttemptCommand {
  public readonly action: SelfServiceAttemptAction;
  public readonly value: string;

  constructor(action: SelfServiceAttemptAction, value: string) {
    this.action = action;
    this.value = value;
  }
}
