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
import { UserFindQuery } from '../models/UserFindQuery.js';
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

  public async handle(command: AuthenticateWithOAuthCommand): Promise<void> {
    const claims: OAuthIdTokenClaims =
      await this.#oauthIdTokenOutputPort.verify(command.idToken);
    const identity: OAuthIdentity = {
      id: command.identityId,
      issuer: claims.issuer,
      subject: claims.subject,
    };

    const linkedUser: UserWithEmailVerification | null =
      await this.#findLinkedUser(claims);

    if (linkedUser !== null) {
      if (linkedUser.emailVerified) {
        return;
      }

      if (this.#verifiedEmailOf(claims) !== linkedUser.email) {
        throw new EmailNotVerifiedError();
      }

      await this.#takeOver(linkedUser, identity, claims);

      return;
    }

    const user: UserWithEmailVerification =
      await this.#findUserByVerifiedEmail(claims);

    const identityAtIssuer: OAuthIdentity | undefined =
      user.oauthIdentities.find(
        (identityOfUser: OAuthIdentity): boolean =>
          identityOfUser.issuer === claims.issuer,
      );

    if (
      identityAtIssuer !== undefined &&
      identityAtIssuer.subject !== claims.subject
    ) {
      throw new AuthenticationFailedError();
    }

    if (user.emailVerified) {
      if (identityAtIssuer === undefined) {
        await this.#link(user, identity, claims);
      }

      return;
    }

    await this.#takeOver(user, identity, claims);
  }

  async #findUserByVerifiedEmail(
    claims: OAuthIdTokenClaims,
  ): Promise<UserWithEmailVerification> {
    const email: string | undefined = this.#verifiedEmailOf(claims);

    if (email === undefined) {
      throw new AuthenticationFailedError();
    }

    const user: UserWithEmailVerification | null =
      await this.#userPersistenceOutputPort.findOne(
        new UserFindQuery({ filters: { email } }),
      );

    if (user === null) {
      throw new AuthenticationFailedError();
    }

    return user;
  }

  async #findLinkedUser(
    claims: OAuthIdTokenClaims,
  ): Promise<UserWithEmailVerification | null> {
    return this.#userPersistenceOutputPort.findOne(
      new UserFindQuery({
        filters: {
          oauthIdentity: {
            issuer: claims.issuer,
            subject: claims.subject,
          },
        },
      }),
    );
  }

  async #isLinkedToVerifiedUser(claims: OAuthIdTokenClaims): Promise<boolean> {
    const linkedUser: UserWithEmailVerification | null =
      await this.#findLinkedUser(claims);

    return linkedUser?.emailVerified === true;
  }

  async #link(
    user: UserWithEmailVerification,
    identity: OAuthIdentity,
    claims: OAuthIdTokenClaims,
  ): Promise<void> {
    try {
      await this.#userPersistenceOutputPort.linkOAuthIdentity(
        user.id,
        identity,
      );
    } catch (error: unknown) {
      await this.#throwUnlessLinkedConcurrently(error, claims);
    }
  }

  async #takeOver(
    user: UserWithEmailVerification,
    identity: OAuthIdentity,
    claims: OAuthIdTokenClaims,
  ): Promise<void> {
    let tookOver: boolean;

    try {
      tookOver =
        await this.#userPersistenceOutputPort.takeOverWithOAuthIdentity(
          user.id,
          identity,
        );
    } catch (error: unknown) {
      await this.#throwUnlessLinkedConcurrently(error, claims);

      return;
    }

    if (!tookOver) {
      await this.#link(user, identity, claims);
    }
  }

  async #throwUnlessLinkedConcurrently(
    error: unknown,
    claims: OAuthIdTokenClaims,
  ): Promise<void> {
    if (
      !OAuthIdentityAlreadyUsedError.is(error) &&
      !OAuthIssuerAlreadyLinkedError.is(error)
    ) {
      throw error;
    }

    if (!(await this.#isLinkedToVerifiedUser(claims))) {
      throw new AuthenticationFailedError(error);
    }
  }

  #verifiedEmailOf(claims: OAuthIdTokenClaims): string | undefined {
    if (
      typeof claims.emailVerified !== 'boolean' ||
      !claims.emailVerified ||
      claims.email === undefined
    ) {
      return undefined;
    }

    const email: string = this.#userService.normalizeEmail(claims.email);

    return this.#userService.isValidEmail(email) ? email : undefined;
  }
}
