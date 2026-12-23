import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  MailRejectedError,
  MailServerUnavailableError,
} from '@pimiento/backend-mail';
import { inject, injectable } from 'inversify';

import { IssueAccessTokenCommand } from '../../../accessTokens/application/models/IssueAccessTokenCommand.js';
import { AccessTokenGenerator } from '../../../accessTokens/application/services/AccessTokenGenerator.js';
import { type AccessTokenGrant } from '../../../accessTokens/domain/models/AccessTokenGrant.js';
import { AccessTokenService } from '../../../accessTokens/domain/services/AccessTokenService.js';
import { SendMailCommand } from '../../../mails/application/models/SendMailCommand.js';
import { SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';
import { UserRole } from '../../domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { EmailVerificationMailBuilder } from '../builders/EmailVerificationMailBuilder.js';
import { PasswordResetMailBuilder } from '../builders/PasswordResetMailBuilder.js';
import { type AccountMailContent } from '../models/AccountMailContent.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { EmailAlreadyVerifiedError } from '../models/EmailAlreadyVerifiedError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { IssuePasswordResetCommand } from '../models/IssuePasswordResetCommand.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { ResetPasswordCommand } from '../models/ResetPasswordCommand.js';
import { type SelfServiceEmailVerification } from '../models/SelfServiceEmailVerification.js';
import { type SelfServiceEmailVerificationRequest } from '../models/SelfServiceEmailVerificationRequest.js';
import { type SelfServiceIdTokenCredentials } from '../models/SelfServiceIdTokenCredentials.js';
import { type SelfServicePasswordCredentials } from '../models/SelfServicePasswordCredentials.js';
import { type SelfServicePasswordReset } from '../models/SelfServicePasswordReset.js';
import { type SelfServicePasswordResetRequest } from '../models/SelfServicePasswordResetRequest.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import { EmailLinkTokenGenerator } from '../services/EmailLinkTokenGenerator.js';
import { IdTokenClaimsReader } from '../services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../services/UuidV4Generator.js';

const SELF_SERVICE_ROLES: readonly UserRole[] = [UserRole.member];

@injectable()
export class UserSelfServiceInputPort {
  readonly #accessTokenService: AccessTokenService = new AccessTokenService();
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;
  readonly #idTokenClaimsReader: IdTokenClaimsReader;
  readonly #emailLinkTokenGenerator: EmailLinkTokenGenerator;
  readonly #emailVerificationMailBuilder: EmailVerificationMailBuilder;
  readonly #passwordResetMailBuilder: PasswordResetMailBuilder;
  readonly #accessTokenGenerator: AccessTokenGenerator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
    @inject(IdTokenClaimsReader)
    idTokenClaimsReader: IdTokenClaimsReader,
    @inject(EmailLinkTokenGenerator)
    emailLinkTokenGenerator: EmailLinkTokenGenerator,
    @inject(EmailVerificationMailBuilder)
    emailVerificationMailBuilder: EmailVerificationMailBuilder,
    @inject(PasswordResetMailBuilder)
    passwordResetMailBuilder: PasswordResetMailBuilder,
    @inject(AccessTokenGenerator)
    accessTokenGenerator: AccessTokenGenerator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
    this.#idTokenClaimsReader = idTokenClaimsReader;
    this.#emailLinkTokenGenerator = emailLinkTokenGenerator;
    this.#emailVerificationMailBuilder = emailVerificationMailBuilder;
    this.#passwordResetMailBuilder = passwordResetMailBuilder;
    this.#accessTokenGenerator = accessTokenGenerator;
  }

  public async signInWithOAuth(
    credentials: SelfServiceIdTokenCredentials,
  ): Promise<AccessTokenGrant> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signInByClientAddress,
      credentials.clientAddress,
    );
    await this.#commandBus.send(
      new ConsumeOAuthNonceCommand(credentials.idToken, credentials.nonce),
    );
    await this.#commandBus.send(
      new AuthenticateWithOAuthCommand(
        this.#uuidV4Generator.generate(),
        credentials.idToken,
      ),
    );

    const { issuer, subject }: OAuthIssuerSubject =
      this.#idTokenClaimsReader.readIssuerAndSubject(credentials.idToken);

    const [user]: UserWithCredentialVersion[] = await this.#queryBus.send<
      UserWithCredentialVersion[]
    >(
      new UserFindQuery({
        filters: {
          oauthIdentity: { issuer, subject },
        },
      }),
    );

    if (user === undefined) {
      throw new AuthenticationFailedError();
    }

    return this.#issueAccessToken(user);
  }

  public async signInWithPassword(
    credentials: SelfServicePasswordCredentials,
  ): Promise<AccessTokenGrant> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signInByClientAddress,
      credentials.clientAddress,
    );
    await this.#consumeAttempt(
      SelfServiceAttemptAction.passwordSignInByEmail,
      credentials.email,
    );

    const user: UserWithCredentialVersion =
      await this.#queryBus.send<UserWithCredentialVersion>(
        new AuthenticateWithPasswordQuery(
          credentials.email,
          credentials.password,
        ),
      );

    return this.#issueAccessToken(user);
  }

  public async signUpWithOAuthIdentity(
    credentials: SelfServiceIdTokenCredentials,
  ): Promise<UserWithEmailVerification> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signUpByClientAddress,
      credentials.clientAddress,
    );
    await this.#commandBus.send(
      new ConsumeOAuthNonceCommand(credentials.idToken, credentials.nonce),
    );

    const id: string = this.#uuidV4Generator.generate();

    await this.#commandBus.send(
      new CreateUserWithOAuthIdentityCommand(
        id,
        this.#uuidV4Generator.generate(),
        credentials.idToken,
        SELF_SERVICE_ROLES,
      ),
    );

    return this.#findCreatedUser(id);
  }

  public async signUpWithPassword(
    credentials: SelfServicePasswordCredentials,
  ): Promise<UserWithEmailVerification> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signUpByClientAddress,
      credentials.clientAddress,
    );

    const id: string = this.#uuidV4Generator.generate();

    await this.#commandBus.send(
      new CreateUserWithPasswordCommand(
        id,
        credentials.email,
        credentials.password,
        SELF_SERVICE_ROLES,
      ),
    );

    const user: UserWithEmailVerification = await this.#findCreatedUser(id);

    await this.#startEmailVerification(user);

    return user;
  }

  public async requestEmailVerification(
    request: SelfServiceEmailVerificationRequest,
  ): Promise<void> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.emailVerificationRequestByClientAddress,
      request.clientAddress,
    );
    await this.#consumeAttempt(
      SelfServiceAttemptAction.emailVerificationRequestByEmail,
      request.email,
    );

    const [user]: UserWithEmailVerification[] = await this.#queryBus.send<
      UserWithEmailVerification[]
    >(
      new UserFindQuery({
        filters: {
          email: request.email,
        },
      }),
    );

    if (user === undefined || user.emailVerified) {
      return;
    }

    try {
      await this.#startEmailVerification(user);
    } catch (error: unknown) {
      if (!EmailAlreadyVerifiedError.is(error)) {
        throw error;
      }
    }
  }

  public async requestPasswordReset(
    request: SelfServicePasswordResetRequest,
  ): Promise<void> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.passwordResetRequestByClientAddress,
      request.clientAddress,
    );
    await this.#consumeAttempt(
      SelfServiceAttemptAction.passwordResetRequestByEmail,
      request.email,
    );

    const [user]: UserWithEmailVerification[] = await this.#queryBus.send<
      UserWithEmailVerification[]
    >(
      new UserFindQuery({
        filters: {
          email: request.email,
        },
      }),
    );

    if (user === undefined) {
      return;
    }

    await this.#startPasswordReset(user);
  }

  public async resetPassword(reset: SelfServicePasswordReset): Promise<void> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.passwordResetByClientAddress,
      reset.clientAddress,
    );
    await this.#commandBus.send(
      new ResetPasswordCommand(reset.token, reset.password),
    );
  }

  public async verifyEmail(
    verification: SelfServiceEmailVerification,
  ): Promise<void> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.emailVerificationByClientAddress,
      verification.clientAddress,
    );
    await this.#commandBus.send(new VerifyEmailCommand(verification.token));
  }

  async #consumeAttempt(
    action: SelfServiceAttemptAction,
    value: string,
  ): Promise<void> {
    await this.#commandBus.send(
      new ConsumeSelfServiceAttemptCommand(action, value),
    );
  }

  async #issueAccessToken(
    user: UserWithCredentialVersion,
  ): Promise<AccessTokenGrant> {
    const expiresAt: Date = this.#accessTokenService.expiresAtFrom(new Date());
    const accessToken: string = this.#accessTokenGenerator.generate();

    await this.#commandBus.send(
      new IssueAccessTokenCommand(
        user.id,
        user.credentialVersion,
        accessToken,
        expiresAt,
      ),
    );

    return {
      accessToken,
      expiresAt,
      user,
    };
  }

  async #findCreatedUser(id: string): Promise<UserWithEmailVerification> {
    const [user]: UserWithEmailVerification[] = await this.#queryBus.send<
      UserWithEmailVerification[]
    >(
      new UserFindQuery({
        filters: {
          ids: [id],
        },
      }),
    );

    if (user === undefined) {
      throw new UserNotFoundError();
    }

    return user;
  }

  async #startEmailVerification(
    user: UserWithEmailVerification,
  ): Promise<void> {
    const token: string = this.#emailLinkTokenGenerator.generate();

    await this.#commandBus.send(
      new IssueEmailVerificationCommand(user.id, token),
    );
    await this.#sendAccountMail(
      user,
      this.#emailVerificationMailBuilder.build(token),
    );
  }

  async #startPasswordReset(user: UserWithEmailVerification): Promise<void> {
    const token: string = this.#emailLinkTokenGenerator.generate();

    await this.#commandBus.send(new IssuePasswordResetCommand(user.id, token));
    await this.#sendAccountMail(
      user,
      this.#passwordResetMailBuilder.build(token),
    );
  }

  async #sendAccountMail(
    user: UserWithEmailVerification,
    content: AccountMailContent,
  ): Promise<void> {
    try {
      await this.#commandBus.send(
        new SendMailCommand({
          ...content,
          id: this.#uuidV4Generator.generate(),
          to: user.email,
        }),
      );
    } catch (error: unknown) {
      if (
        !MailServerUnavailableError.is(error) &&
        !MailRejectedError.is(error)
      ) {
        throw error;
      }
    }
  }
}
