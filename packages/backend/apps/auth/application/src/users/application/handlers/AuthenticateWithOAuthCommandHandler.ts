import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { UserService } from '../../domain/services/UserService.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { EmailNotVerifiedError } from '../models/EmailNotVerifiedError.js';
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

    const linkedUser: UserWithEmailVerification | null =
      await this.#findLinkedUser(claims);

    if (linkedUser !== null) {
      if (!linkedUser.emailVerified) {
        throw new EmailNotVerifiedError();
      }

      return;
    }

    const user: UserWithEmailVerification =
      await this.#findUserByVerifiedEmail(claims);

    if (!user.emailVerified) {
      throw new AuthenticationFailedError();
    }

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

  async #findUserByVerifiedEmail(
    claims: OAuthIdTokenClaims,
  ): Promise<UserWithEmailVerification> {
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

    const user: UserWithEmailVerification | null =
      await this.userPersistenceOutputPort.findByEmail(email);

    if (user === null) {
      throw new AuthenticationFailedError();
    }

    return user;
  }

  async #findLinkedUser(
    claims: OAuthIdTokenClaims,
  ): Promise<UserWithEmailVerification | null> {
    return this.userPersistenceOutputPort.findByOAuthIdentity(
      claims.issuer,
      claims.subject,
    );
  }

  async #isLinked(claims: OAuthIdTokenClaims): Promise<boolean> {
    return (await this.#findLinkedUser(claims)) !== null;
  }

  async #link(
    user: UserWithEmailVerification,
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

      const wasLinkedByConcurrentSignIn: boolean = await this.#isLinked(claims);

      if (!wasLinkedByConcurrentSignIn) {
        throw new AuthenticationFailedError(error);
      }
    }
  }
}
