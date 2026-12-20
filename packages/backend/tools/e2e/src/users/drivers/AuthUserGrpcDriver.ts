import {
  type CreateWithPasswordRequest,
  type CreateWithPasswordResponse,
  type UserServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { type AuthUserGrpcDriverOptions } from '../models/AuthUserGrpcDriverOptions.js';

const ADMIN_ROLES: readonly string[] = ['admin', 'member'];

export class AuthUserGrpcDriver {
  readonly #options: AuthUserGrpcDriverOptions;
  readonly #userServiceClient: UserServiceClient;

  constructor(
    userServiceClient: UserServiceClient,
    options: AuthUserGrpcDriverOptions,
  ) {
    this.#options = options;
    this.#userServiceClient = userServiceClient;
  }

  public close(): void {
    this.#userServiceClient.close();
  }

  public async createAdmin(email: string, password: string): Promise<string> {
    const response: CreateWithPasswordResponse = await callGrpcUnary<
      CreateWithPasswordRequest,
      CreateWithPasswordResponse
    >(
      this.#userServiceClient.createWithPassword.bind(this.#userServiceClient),
      { email, password, roles: [...ADMIN_ROLES] },
      this.#options.deadlineMs,
    );

    if (response.user === undefined) {
      throw new Error('The auth service created an admin without a user');
    }

    return response.user.id;
  }

  public async isReachable(): Promise<boolean> {
    return new Promise<boolean>((resolve: (reachable: boolean) => void) => {
      this.#userServiceClient.waitForReady(
        Date.now() + this.#options.deadlineMs,
        (error: Error | undefined): void => {
          resolve(error === undefined);
        },
      );
    });
  }
}
