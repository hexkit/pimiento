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

  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    private readonly oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(
    command: CreateUserWithOAuthIdentityCommand,
  ): Promise<void> {
    const roles: readonly string[] = command.roles;

    if (!this.#userService.isValidRoles(roles)) {
      throw new UserInvalidError();
    }

    const claims: OAuthIdTokenClaims = await this.oauthIdTokenOutputPort.verify(
      command.idToken,
    );

    // Only the boolean true counts, even from an adapter that breaks the port type.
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

    await this.userPersistenceOutputPort.createWithOAuthIdentity({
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
