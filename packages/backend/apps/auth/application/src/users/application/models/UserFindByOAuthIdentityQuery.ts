import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'auth.user.findByOAuthIdentity',
})
export class UserFindByOAuthIdentityQuery {
  public readonly issuer: string;
  public readonly subject: string;

  constructor(issuer: string, subject: string) {
    this.issuer = issuer;
    this.subject = subject;
  }
}
