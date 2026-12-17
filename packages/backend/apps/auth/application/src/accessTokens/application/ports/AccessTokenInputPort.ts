import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UserFindQuery } from '../../../users/application/models/UserFindQuery.js';
import { UserRole } from '../../../users/domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../../users/domain/models/UserWithCredentialVersion.js';
import { type UserWithEmailVerification } from '../../../users/domain/models/UserWithEmailVerification.js';
import { AccessForbiddenError } from '../models/AccessForbiddenError.js';
import { AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { AccessTokenInvalidError } from '../models/AccessTokenInvalidError.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';
import { RevokeAccessTokenCommand } from '../models/RevokeAccessTokenCommand.js';

@injectable()
export class AccessTokenInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
  }

  public async authenticate(
    accessToken: string,
  ): Promise<UserWithEmailVerification> {
    const record: AccessTokenRecord | null =
      await this.#queryBus.send<AccessTokenRecord | null>(
        new AccessTokenFindQuery(accessToken),
      );

    if (record === null) {
      throw new AccessTokenInvalidError();
    }

    const [user]: UserWithCredentialVersion[] = await this.#queryBus.send<
      UserWithCredentialVersion[]
    >(
      new UserFindQuery({
        id: record.userId,
      }),
    );

    if (
      user === undefined ||
      user.credentialVersion !== record.credentialVersion
    ) {
      throw new AccessTokenInvalidError();
    }

    return user;
  }

  public async authenticateAdmin(
    accessToken: string,
  ): Promise<UserWithEmailVerification> {
    const user: UserWithEmailVerification =
      await this.authenticate(accessToken);

    if (!user.roles.includes(UserRole.admin)) {
      throw new AccessForbiddenError();
    }

    return user;
  }

  public async signOut(accessToken: string): Promise<void> {
    await this.authenticate(accessToken);

    await this.#commandBus.send(new RevokeAccessTokenCommand(accessToken));
  }
}
