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

  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    private readonly oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(command: LinkOAuthIdentityCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    const userId: string = this.#userService.normalizeId(command.userId);
    const claims: OAuthIdTokenClaims = await this.oauthIdTokenOutputPort.verify(
      command.idToken,
    );

    try {
      await this.userPersistenceOutputPort.linkOAuthIdentity(userId, {
        id: command.identityId,
        issuer: claims.issuer,
        subject: claims.subject,
      });
    } catch (error: unknown) {
      if (
        !(error instanceof OAuthIdentityAlreadyUsedError) &&
        !(error instanceof OAuthIssuerAlreadyLinkedError)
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
      await this.userPersistenceOutputPort.findByOAuthIdentity(
        claims.issuer,
        claims.subject,
      );

    return user?.id === userId;
  }
}
