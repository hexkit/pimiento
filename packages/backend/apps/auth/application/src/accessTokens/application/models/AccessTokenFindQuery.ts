import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'auth.accessToken.find',
})
export class AccessTokenFindQuery {
  public readonly token: string;

  constructor(token: string) {
    this.token = token;
  }
}
