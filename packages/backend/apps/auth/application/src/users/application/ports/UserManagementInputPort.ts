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

import { SendMailCommand } from '../../../mails/application/models/SendMailCommand.js';
import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { EmailVerificationMailBuilder } from '../builders/EmailVerificationMailBuilder.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type UserToCreateWithOAuthIdentity } from '../models/UserToCreateWithOAuthIdentity.js';
import { type UserToCreateWithPassword } from '../models/UserToCreateWithPassword.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import { EmailLinkTokenGenerator } from '../services/EmailLinkTokenGenerator.js';
import { IdTokenClaimsReader } from '../services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../services/UuidV4Generator.js';

@injectable()
export class UserManagementInputPort {
  constructor(
    @inject(commandBusIdentifier)
    private readonly commandBus: CommandBus,
    @inject(queryBusIdentifier)
    private readonly queryBus: QueryBus,
    @inject(UuidV4Generator)
    private readonly uuidV4Generator: UuidV4Generator,
    @inject(IdTokenClaimsReader)
    private readonly idTokenClaimsReader: IdTokenClaimsReader,
    @inject(EmailLinkTokenGenerator)
    private readonly emailLinkTokenGenerator: EmailLinkTokenGenerator,
    @inject(EmailVerificationMailBuilder)
    private readonly emailVerificationMailBuilder: EmailVerificationMailBuilder,
  ) {}

  public async authenticateWithOAuth(
    idToken: string,
  ): Promise<UserWithEmailVerification> {
    await this.commandBus.send(
      new AuthenticateWithOAuthCommand(
        this.uuidV4Generator.generate(),
        idToken,
      ),
    );

    const { issuer, subject }: OAuthIssuerSubject =
      this.idTokenClaimsReader.readIssuerAndSubject(idToken);

    const user: UserWithEmailVerification | null =
      await this.queryBus.send<UserWithEmailVerification | null>(
        new UserFindByOAuthIdentityQuery(issuer, subject),
      );

    if (user === null) {
      throw new AuthenticationFailedError();
    }

    return user;
  }

  public async authenticateWithPassword(
    email: string,
    password: string,
  ): Promise<UserWithEmailVerification> {
    return this.queryBus.send<UserWithEmailVerification>(
      new AuthenticateWithPasswordQuery(email, password),
    );
  }

  public async createWithOAuthIdentity(
    user: UserToCreateWithOAuthIdentity,
  ): Promise<UserWithEmailVerification> {
    const id: string = this.uuidV4Generator.generate();

    await this.commandBus.send(
      new CreateUserWithOAuthIdentityCommand(
        id,
        this.uuidV4Generator.generate(),
        user.idToken,
        user.roles,
      ),
    );

    return this.#findWrittenUser(id);
  }

  public async createWithPassword(
    user: UserToCreateWithPassword,
  ): Promise<UserWithEmailVerification> {
    const id: string = this.uuidV4Generator.generate();

    await this.commandBus.send(
      new CreateUserWithPasswordCommand(
        id,
        user.email,
        user.password,
        user.roles,
      ),
    );

    const createdUser: UserWithEmailVerification =
      await this.#findWrittenUser(id);

    await this.#startEmailVerification(createdUser);

    return createdUser;
  }

  public async find(
    properties: Partial<UserFindQuery>,
  ): Promise<UserWithEmailVerification | null> {
    return this.queryBus.send<UserWithEmailVerification | null>(
      new UserFindQuery(properties),
    );
  }

  public async linkOAuthIdentity(
    userId: string,
    idToken: string,
  ): Promise<UserWithEmailVerification> {
    await this.commandBus.send(
      new LinkOAuthIdentityCommand(
        userId,
        this.uuidV4Generator.generate(),
        idToken,
      ),
    );

    return this.#findWrittenUser(userId);
  }

  public async setPassword(
    userId: string,
    password: string,
  ): Promise<UserWithEmailVerification> {
    await this.commandBus.send(new SetUserPasswordCommand(userId, password));

    return this.#findWrittenUser(userId);
  }

  public async verifyEmail(token: string): Promise<void> {
    await this.commandBus.send(new VerifyEmailCommand(token));
  }

  async #findWrittenUser(userId: string): Promise<UserWithEmailVerification> {
    const user: UserWithEmailVerification | null =
      await this.queryBus.send<UserWithEmailVerification | null>(
        new UserFindQuery({
          id: userId,
        }),
      );

    if (user === null) {
      throw new UserNotFoundError();
    }

    return user;
  }

  async #startEmailVerification(
    user: UserWithEmailVerification,
  ): Promise<void> {
    const token: string = this.emailLinkTokenGenerator.generate();

    await this.commandBus.send(
      new IssueEmailVerificationCommand(user.id, token),
    );

    try {
      await this.commandBus.send(
        new SendMailCommand({
          ...this.emailVerificationMailBuilder.build(token),
          id: this.uuidV4Generator.generate(),
          to: user.email,
        }),
      );
    } catch (error: unknown) {
      if (
        !(error instanceof MailServerUnavailableError) &&
        !(error instanceof MailRejectedError)
      ) {
        throw error;
      }
    }
  }
}
