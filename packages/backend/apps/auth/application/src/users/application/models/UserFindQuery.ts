import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'auth.user.find',
})
export class UserFindQuery {
  public readonly email: string | undefined;
  public readonly emailLike: string | undefined;
  public readonly id: string | undefined;
  public readonly ids: readonly string[] | undefined;
  public readonly page: number | undefined;
  public readonly pageSize: number | undefined;

  constructor(properties: Partial<UserFindQuery>) {
    this.email = properties.email;
    this.emailLike = properties.emailLike;
    this.id = properties.id;
    this.ids = properties.ids;
    this.page = properties.page;
    this.pageSize = properties.pageSize;
  }
}
