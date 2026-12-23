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
import { DeleteManyUsersCommand } from '../models/DeleteManyUsersCommand.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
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
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;
  readonly #idTokenClaimsReader: IdTokenClaimsReader;
  readonly #emailLinkTokenGenerator: EmailLinkTokenGenerator;
  readonly #emailVerificationMailBuilder: EmailVerificationMailBuilder;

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
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
    this.#idTokenClaimsReader = idTokenClaimsReader;
    this.#emailLinkTokenGenerator = emailLinkTokenGenerator;
    this.#emailVerificationMailBuilder = emailVerificationMailBuilder;
  }

  public async authenticateWithOAuth(
    idToken: string,
  ): Promise<UserWithEmailVerification> {
    await this.#commandBus.send(
      new AuthenticateWithOAuthCommand(
        this.#uuidV4Generator.generate(),
        idToken,
      ),
    );

    const { issuer, subject }: OAuthIssuerSubject =
      this.#idTokenClaimsReader.readIssuerAndSubject(idToken);

    const [user]: UserWithEmailVerification[] = await this.#queryBus.send<
      UserWithEmailVerification[]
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

    return user;
  }

  public async authenticateWithPassword(
    email: string,
    password: string,
  ): Promise<UserWithEmailVerification> {
    return this.#queryBus.send<UserWithEmailVerification>(
      new AuthenticateWithPasswordQuery(email, password),
    );
  }

  public async createWithOAuthIdentity(
    user: UserToCreateWithOAuthIdentity,
  ): Promise<UserWithEmailVerification> {
    const id: string = this.#uuidV4Generator.generate();

    await this.#commandBus.send(
      new CreateUserWithOAuthIdentityCommand(
        id,
        this.#uuidV4Generator.generate(),
        user.idToken,
        user.roles,
      ),
    );

    return this.#findWrittenUser(id);
  }

  public async createWithPassword(
    user: UserToCreateWithPassword,
  ): Promise<UserWithEmailVerification> {
    const id: string = this.#uuidV4Generator.generate();

    await this.#commandBus.send(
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

  public async deleteMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new DeleteManyUsersCommand(ids));
  }

  public async find(properties: {
    readonly email?: string | undefined;
    readonly id?: string | undefined;
  }): Promise<UserWithEmailVerification | null> {
    if (properties.email === undefined && properties.id === undefined) {
      return null;
    }

    const [user]: UserWithEmailVerification[] = await this.findMany({
      filters: {
        email: properties.email,
        ids: properties.id === undefined ? undefined : [properties.id],
      },
      pagination: undefined,
    });

    return user ?? null;
  }

  public async findMany(
    properties: UserFindQuery,
  ): Promise<UserWithEmailVerification[]> {
    return this.#queryBus.send<UserWithEmailVerification[]>(
      new UserFindQuery(properties),
    );
  }

  public async linkOAuthIdentity(
    userId: string,
    idToken: string,
  ): Promise<UserWithEmailVerification> {
    await this.#commandBus.send(
      new LinkOAuthIdentityCommand(
        userId,
        this.#uuidV4Generator.generate(),
        idToken,
      ),
    );

    return this.#findWrittenUser(userId);
  }

  public async setPassword(
    userId: string,
    password: string,
  ): Promise<UserWithEmailVerification> {
    await this.#commandBus.send(new SetUserPasswordCommand(userId, password));

    return this.#findWrittenUser(userId);
  }

  public async verifyEmail(token: string): Promise<void> {
    await this.#commandBus.send(new VerifyEmailCommand(token));
  }

  async #findWrittenUser(userId: string): Promise<UserWithEmailVerification> {
    const user: UserWithEmailVerification | null = await this.find({
      id: userId,
    });

    if (user === null) {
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

    try {
      await this.#commandBus.send(
        new SendMailCommand({
          ...this.#emailVerificationMailBuilder.build(token),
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
