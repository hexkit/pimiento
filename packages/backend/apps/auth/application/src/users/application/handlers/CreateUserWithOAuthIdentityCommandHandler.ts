import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserService } from '../../domain/services/UserService.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../ports/OAuthIdTokenOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: CreateUserWithOAuthIdentityCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateUserWithOAuthIdentityCommandHandler {
  readonly #userService: UserService = new UserService();
  readonly #oauthIdTokenOutputPort: OAuthIdTokenOutputPort;
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#oauthIdTokenOutputPort = oauthIdTokenOutputPort;
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(
    command: CreateUserWithOAuthIdentityCommand,
  ): Promise<void> {
    const roles: readonly string[] = command.roles;

    if (!this.#userService.isValidRoles(roles)) {
      throw new UserInvalidError();
    }

    const claims: OAuthIdTokenClaims =
      await this.#oauthIdTokenOutputPort.verify(command.idToken);

    if (
      typeof claims.emailVerified !== 'boolean' ||
      !claims.emailVerified ||
      claims.email === undefined
    ) {
      throw new UserInvalidError();
    }

    const email: string = this.#userService.normalizeEmail(claims.email);

    if (!this.#userService.isValidEmail(email)) {
      throw new UserInvalidError();
    }

    await this.#userPersistenceOutputPort.createWithOAuthIdentity({
      email,
      id: command.id,
      identity: {
        id: command.identityId,
        issuer: claims.issuer,
        subject: claims.subject,
      },
      roles,
    });
  }
}
