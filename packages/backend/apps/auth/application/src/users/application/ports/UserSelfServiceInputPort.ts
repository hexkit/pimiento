import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';
import { type User } from '../../domain/models/User.js';
import { UserRole } from '../../domain/models/UserRole.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { type SelfServiceIdTokenCredentials } from '../models/SelfServiceIdTokenCredentials.js';
import { type SelfServicePasswordCredentials } from '../models/SelfServicePasswordCredentials.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { IdTokenClaimsReader } from '../services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../services/UuidV4Generator.js';

const SELF_SERVICE_ROLES: readonly UserRole[] = [UserRole.member];

@injectable()
export class UserSelfServiceInputPort {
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

  public async authenticateWithOAuth(
    credentials: SelfServiceIdTokenCredentials,
  ): Promise<User> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signInByClientAddress,
      credentials.clientAddress,
    );
    await this.commandBus.send(
      new ConsumeOAuthNonceCommand(credentials.idToken, credentials.nonce),
    );
    await this.commandBus.send(
      new AuthenticateWithOAuthCommand(
        this.uuidV4Generator.generate(),
        credentials.idToken,
      ),
    );

    const { issuer, subject }: OAuthIssuerSubject =
      this.idTokenClaimsReader.readIssuerAndSubject(credentials.idToken);

    const user: User | null = await this.queryBus.send<User | null>(
      new UserFindByOAuthIdentityQuery(issuer, subject),
    );

    if (user === null) {
      throw new AuthenticationFailedError();
    }

    return user;
  }

  public async authenticateWithPassword(
    credentials: SelfServicePasswordCredentials,
  ): Promise<User> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signInByClientAddress,
      credentials.clientAddress,
    );
    await this.#consumeAttempt(
      SelfServiceAttemptAction.passwordSignInByEmail,
      credentials.email,
    );

    return this.queryBus.send<User>(
      new AuthenticateWithPasswordQuery(
        credentials.email,
        credentials.password,
      ),
    );
  }

  public async signUpWithOAuthIdentity(
    credentials: SelfServiceIdTokenCredentials,
  ): Promise<User> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signUpByClientAddress,
      credentials.clientAddress,
    );
    await this.commandBus.send(
      new ConsumeOAuthNonceCommand(credentials.idToken, credentials.nonce),
    );

    const id: string = this.uuidV4Generator.generate();

    await this.commandBus.send(
      new CreateUserWithOAuthIdentityCommand(
        id,
        this.uuidV4Generator.generate(),
        credentials.idToken,
        SELF_SERVICE_ROLES,
      ),
    );

    return this.#findCreatedUser(id);
  }

  public async signUpWithPassword(
    credentials: SelfServicePasswordCredentials,
  ): Promise<User> {
    await this.#consumeAttempt(
      SelfServiceAttemptAction.signUpByClientAddress,
      credentials.clientAddress,
    );

    const id: string = this.uuidV4Generator.generate();

    await this.commandBus.send(
      new CreateUserWithPasswordCommand(
        id,
        credentials.email,
        credentials.password,
        SELF_SERVICE_ROLES,
      ),
    );

    return this.#findCreatedUser(id);
  }

  async #consumeAttempt(
    action: SelfServiceAttemptAction,
    value: string,
  ): Promise<void> {
    await this.commandBus.send(
      new ConsumeSelfServiceAttemptCommand(action, value),
    );
  }

  async #findCreatedUser(id: string): Promise<User> {
    const user: User | null = await this.queryBus.send<User | null>(
      new UserFindQuery({
        id,
      }),
    );

    if (user === null) {
      throw new UserNotFoundError();
    }

    return user;
  }
}
