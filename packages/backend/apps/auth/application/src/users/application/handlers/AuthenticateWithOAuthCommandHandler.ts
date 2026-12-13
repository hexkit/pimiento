import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type User } from '../../domain/models/User.js';
import { UserService } from '../../domain/services/UserService.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthIssuerAlreadyLinkedError } from '../models/OAuthIssuerAlreadyLinkedError.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../ports/OAuthIdTokenOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: AuthenticateWithOAuthCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AuthenticateWithOAuthCommandHandler {
  readonly #userService: UserService = new UserService();

  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    private readonly oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(command: AuthenticateWithOAuthCommand): Promise<void> {
    const claims: OAuthIdTokenClaims = await this.oauthIdTokenOutputPort.verify(
      command.idToken,
    );

    if (await this.#isLinked(claims)) {
      return;
    }

    const user: User = await this.#findUserByVerifiedEmail(claims);

    const identityAtIssuer: OAuthIdentity | undefined =
      user.oauthIdentities.find(
        (identity: OAuthIdentity): boolean => identity.issuer === claims.issuer,
      );

    if (identityAtIssuer !== undefined) {
      if (identityAtIssuer.subject === claims.subject) {
        return;
      }

      throw new AuthenticationFailedError();
    }

    await this.#link(user, command.identityId, claims);
  }

  async #findUserByVerifiedEmail(claims: OAuthIdTokenClaims): Promise<User> {
    // Only the boolean true counts, even from an adapter that breaks the port type.
    if (
      typeof claims.emailVerified !== 'boolean' ||
      !claims.emailVerified ||
      claims.email === undefined
    ) {
      throw new AuthenticationFailedError();
    }

    const email: string = this.#userService.normalizeEmail(claims.email);

    if (!this.#userService.isValidEmail(email)) {
      throw new AuthenticationFailedError();
    }

    const user: User | null =
      await this.userPersistenceOutputPort.findByEmail(email);

    if (user === null) {
      throw new AuthenticationFailedError();
    }

    return user;
  }

  async #isLinked(claims: OAuthIdTokenClaims): Promise<boolean> {
    const user: User | null =
      await this.userPersistenceOutputPort.findByOAuthIdentity(
        claims.issuer,
        claims.subject,
      );

    return user !== null;
  }

  async #link(
    user: User,
    identityId: string,
    claims: OAuthIdTokenClaims,
  ): Promise<void> {
    try {
      await this.userPersistenceOutputPort.linkOAuthIdentity(user.id, {
        id: identityId,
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

      // A concurrent insert of the same pair breaks both unique indexes, so
      // the error class alone cannot tell a duplicate sign-in from another
      // subject at that issuer.
      if (!(await this.#isLinked(claims))) {
        throw new AuthenticationFailedError(error);
      }
    }
  }
}
