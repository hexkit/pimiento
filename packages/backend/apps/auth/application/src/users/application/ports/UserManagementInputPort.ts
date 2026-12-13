import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type User } from '../../domain/models/User.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type UserToCreateWithOAuthIdentity } from '../models/UserToCreateWithOAuthIdentity.js';
import { type UserToCreateWithPassword } from '../models/UserToCreateWithPassword.js';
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
  ) {}

  public async authenticateWithOAuth(idToken: string): Promise<User> {
    await this.commandBus.send(
      new AuthenticateWithOAuthCommand(
        this.uuidV4Generator.generate(),
        idToken,
      ),
    );

    // The command handler has just verified this exact token.
    const { issuer, subject }: OAuthIssuerSubject =
      this.idTokenClaimsReader.readIssuerAndSubject(idToken);

    const user: User | null = await this.queryBus.send<User | null>(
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
  ): Promise<User> {
    return this.queryBus.send<User>(
      new AuthenticateWithPasswordQuery(email, password),
    );
  }

  public async createWithOAuthIdentity(
    user: UserToCreateWithOAuthIdentity,
  ): Promise<User> {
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
  ): Promise<User> {
    const id: string = this.uuidV4Generator.generate();

    await this.commandBus.send(
      new CreateUserWithPasswordCommand(
        id,
        user.email,
        user.password,
        user.roles,
      ),
    );

    return this.#findWrittenUser(id);
  }

  public async find(properties: Partial<UserFindQuery>): Promise<User | null> {
    return this.queryBus.send<User | null>(new UserFindQuery(properties));
  }

  public async linkOAuthIdentity(
    userId: string,
    idToken: string,
  ): Promise<User> {
    await this.commandBus.send(
      new LinkOAuthIdentityCommand(
        userId,
        this.uuidV4Generator.generate(),
        idToken,
      ),
    );

    return this.#findWrittenUser(userId);
  }

  public async setPassword(userId: string, password: string): Promise<User> {
    await this.commandBus.send(new SetUserPasswordCommand(userId, password));

    return this.#findWrittenUser(userId);
  }

  async #findWrittenUser(userId: string): Promise<User> {
    const user: User | null = await this.queryBus.send<User | null>(
      new UserFindQuery({
        id: userId,
      }),
    );

    if (user === null) {
      throw new UserNotFoundError();
    }

    return user;
  }
}
