import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { UserService } from '../../domain/services/UserService.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthIssuerAlreadyLinkedError } from '../models/OAuthIssuerAlreadyLinkedError.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../ports/OAuthIdTokenOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: LinkOAuthIdentityCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class LinkOAuthIdentityCommandHandler {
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

  public async handle(command: LinkOAuthIdentityCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    const userId: string = this.#userService.normalizeId(command.userId);
    const claims: OAuthIdTokenClaims =
      await this.#oauthIdTokenOutputPort.verify(command.idToken);

    try {
      await this.#userPersistenceOutputPort.linkOAuthIdentity(userId, {
        id: command.identityId,
        issuer: claims.issuer,
        subject: claims.subject,
      });
    } catch (error: unknown) {
      if (
        !OAuthIdentityAlreadyUsedError.is(error) &&
        !OAuthIssuerAlreadyLinkedError.is(error)
      ) {
        throw error;
      }

      if (!(await this.#isAlreadyLinkedTo(userId, claims))) {
        throw error;
      }
    }
  }

  async #isAlreadyLinkedTo(
    userId: string,
    claims: OAuthIdTokenClaims,
  ): Promise<boolean> {
    const user: UserWithEmailVerification | null =
      await this.#userPersistenceOutputPort.findOne(
        new UserFindQuery({
          filters: {
            oauthIdentity: {
              issuer: claims.issuer,
              subject: claims.subject,
            },
          },
        }),
      );

    return user?.id === userId;
  }
}
