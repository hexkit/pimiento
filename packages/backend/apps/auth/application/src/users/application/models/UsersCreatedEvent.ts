import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';

@Event({
  identifier: 'auth.users.created',
})
export class UsersCreatedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
