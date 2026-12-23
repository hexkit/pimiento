import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { UserService } from '../../domain/services/UserService.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { EmailNotVerifiedError } from '../models/EmailNotVerifiedError.js';
import { type PasswordCredential } from '../models/PasswordCredential.js';
import {
  type PasswordCredentialPersistenceOutputPort,
  passwordCredentialPersistenceOutputPortIdentifier,
} from '../ports/PasswordCredentialPersistenceOutputPort.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../ports/PasswordHasherOutputPort.js';

@QueryHandler({
  query: AuthenticateWithPasswordQuery,
})
@injectable()
export class AuthenticateWithPasswordQueryHandler implements CqrsQueryHandler<
  AuthenticateWithPasswordQuery,
  UserWithCredentialVersion
> {
  readonly #userService: UserService = new UserService();
  readonly #passwordCredentialPersistenceOutputPort: PasswordCredentialPersistenceOutputPort;
  readonly #passwordHasherOutputPort: PasswordHasherOutputPort;

  constructor(
    @inject(passwordCredentialPersistenceOutputPortIdentifier)
    passwordCredentialPersistenceOutputPort: PasswordCredentialPersistenceOutputPort,
    @inject(passwordHasherOutputPortIdentifier)
    passwordHasherOutputPort: PasswordHasherOutputPort,
  ) {
    this.#passwordCredentialPersistenceOutputPort =
      passwordCredentialPersistenceOutputPort;
    this.#passwordHasherOutputPort = passwordHasherOutputPort;
  }

  public async handle(
    query: AuthenticateWithPasswordQuery,
  ): Promise<UserWithCredentialVersion> {
    const email: string = this.#userService.normalizeEmail(query.email);
    const password: string = this.#userService.normalizePassword(
      query.password,
    );

    if (!this.#userService.isWellFormedPassword(password)) {
      throw new AuthenticationFailedError();
    }

    const credential: PasswordCredential | null =
      await this.#passwordCredentialPersistenceOutputPort.findOne({
        filters: { userEmail: email },
      });

    if (credential === null) {
      await this.#takeAsLongAsAWrongPassword(password);

      throw new AuthenticationFailedError();
    }

    const matches: boolean = await this.#passwordHasherOutputPort.verify(
      password,
      credential.passwordHash,
    );

    if (!matches) {
      throw new AuthenticationFailedError();
    }

    if (!credential.user.emailVerified) {
      throw new EmailNotVerifiedError();
    }

    return credential.user;
  }

  async #takeAsLongAsAWrongPassword(password: string): Promise<void> {
    await this.#passwordHasherOutputPort.verify(
      password,
      this.#passwordHasherOutputPort.dummyHash(),
    );
  }
}
