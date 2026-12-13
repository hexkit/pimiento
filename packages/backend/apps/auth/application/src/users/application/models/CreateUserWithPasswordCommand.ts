import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.createWithPassword',
})
export class CreateUserWithPasswordCommand {
  public readonly email: string;
  public readonly id: string;
  public readonly password: string;
  public readonly roles: readonly string[];

  constructor(
    id: string,
    email: string,
    password: string,
    roles: readonly string[],
  ) {
    this.email = email;
    this.id = id;
    this.password = password;
    this.roles = [...roles];
  }
}
