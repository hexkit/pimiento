import 'reflect-metadata';

import {
  type FindManyUserResponse,
  type User,
  type UserFindQuery,
  UserServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { inject, injectable } from 'inversify';

import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { UserDirectoryUnavailableError } from '../../../application/models/UserDirectoryUnavailableError.js';
import { type UserDirectoryOutputPort } from '../../../application/ports/UserDirectoryOutputPort.js';

@injectable()
export class UserDirectoryGrpcAdapter implements UserDirectoryOutputPort {
  readonly #userServiceClient: UserServiceClient;

  constructor(
    @inject(UserServiceClient)
    userServiceClient: UserServiceClient,
  ) {
    this.#userServiceClient = userServiceClient;
  }

  public async findExisting(
    ids: readonly string[],
    deadline: Date,
  ): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }

    let response: FindManyUserResponse;

    try {
      response = await callGrpcUnary<UserFindQuery, FindManyUserResponse>(
        this.#userServiceClient.findMany.bind(this.#userServiceClient),
        { filters: { ids: [...ids] } },
        calculateRemainingMilliseconds(deadline),
      );
    } catch (error: unknown) {
      throw new UserDirectoryUnavailableError(error);
    }

    return response.users.map((user: User): string => user.id);
  }
}
