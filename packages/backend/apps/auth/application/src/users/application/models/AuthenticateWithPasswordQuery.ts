import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'auth.user.authenticateWithPassword',
})
export class AuthenticateWithPasswordQuery {
  public readonly email: string;
  public readonly password: string;

  constructor(email: string, password: string) {
    this.email = email;
    this.password = password;
  }
}
