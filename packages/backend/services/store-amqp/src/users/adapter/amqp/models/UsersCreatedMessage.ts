import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';

@Event({
  identifier: 'store.users.created',
})
export class UsersCreatedMessage {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = ids;
  }
}
