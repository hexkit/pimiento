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
import { AccessTokenService } from '../../domain/services/AccessTokenService.js';
import { AccessForbiddenError } from '../models/AccessForbiddenError.js';
import { AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { AccessTokenInvalidError } from '../models/AccessTokenInvalidError.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';
import { RevokeAccessTokenCommand } from '../models/RevokeAccessTokenCommand.js';

@injectable()
export class AccessTokenInputPort {
  readonly #accessTokenService: AccessTokenService = new AccessTokenService();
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
    if (!this.#accessTokenService.isWellFormedToken(accessToken)) {
      throw new AccessTokenInvalidError();
    }

    const [record]: AccessTokenRecord[] = await this.#queryBus.send<
      AccessTokenRecord[]
    >(
      new AccessTokenFindQuery({
        filters: {
          tokenHashes: [this.#accessTokenService.hashToken(accessToken)],
        },
      }),
    );

    if (record === undefined) {
      throw new AccessTokenInvalidError();
    }

    const [user]: UserWithCredentialVersion[] = await this.#queryBus.send<
      UserWithCredentialVersion[]
    >(
      new UserFindQuery({
        filters: {
          ids: [record.userId],
        },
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
