import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'auth.user.find',
})
export class UserFindQuery {
  public readonly email: string | undefined;
  public readonly id: string | undefined;

  constructor(properties: Partial<UserFindQuery>) {
    this.email = properties.email;
    this.id = properties.id;
  }
}
