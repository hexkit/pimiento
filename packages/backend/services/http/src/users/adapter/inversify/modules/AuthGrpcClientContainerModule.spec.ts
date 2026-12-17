import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import {
  AccessTokenServiceClient,
  UserServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { AuthGrpcClientContainerModule } from './AuthGrpcClientContainerModule.js';

const {
  accessTokenServiceClientMock,
  createInsecureMock,
  insecureCredentialsFixture,
  userSelfServiceClientMock,
  userServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    accessTokenServiceClientMock: vitest.fn(
      function AccessTokenServiceClient(): void {},
    ),
    createInsecureMock: vitest.fn(() => insecureCredentials),
    insecureCredentialsFixture: insecureCredentials,
    userSelfServiceClientMock: vitest.fn(
      function UserSelfServiceClient(): void {},
    ),
    userServiceClientMock: vitest.fn(function UserServiceClient(): void {}),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(
  import('@pimiento/backend-auth-user-grpc'),
  async (importOriginal) => ({
    ...(await importOriginal()),
    AccessTokenServiceClient:
      accessTokenServiceClientMock as unknown as typeof AccessTokenServiceClient,
    UserSelfServiceClient:
      userSelfServiceClientMock as unknown as typeof UserSelfServiceClient,
    UserServiceClient:
      userServiceClientMock as unknown as typeof UserServiceClient,
  }),
);

describe(AuthGrpcClientContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;
      let firstAccessTokenServiceClient: AccessTokenServiceClient;
      let secondAccessTokenServiceClient: AccessTokenServiceClient;
      let firstUserServiceClient: UserServiceClient;
      let secondUserServiceClient: UserServiceClient;
      let firstUserSelfServiceClient: UserSelfServiceClient;
      let secondUserSelfServiceClient: UserSelfServiceClient;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container.load(new AuthGrpcClientContainerModule());

        firstAccessTokenServiceClient = container.get(AccessTokenServiceClient);
        secondAccessTokenServiceClient = container.get(
          AccessTokenServiceClient,
        );
        firstUserServiceClient = container.get(UserServiceClient);
        secondUserServiceClient = container.get(UserServiceClient);
        firstUserSelfServiceClient = container.get(UserSelfServiceClient);
        secondUserSelfServiceClient = container.get(UserSelfServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one access token client for the auth gRPC address with insecure credentials', () => {
        expect(accessTokenServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.authGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one self-service client for the auth gRPC address with insecure credentials', () => {
        expect(userSelfServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.authGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one user client for the auth gRPC address with insecure credentials', () => {
        expect(userServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.authGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should bind the user client as a singleton', () => {
        expect(firstUserServiceClient).toBe(
          userServiceClientMock.mock.instances[0],
        );
        expect(secondUserServiceClient).toBe(firstUserServiceClient);
      });

      it('should bind the access token client as a singleton', () => {
        expect(firstAccessTokenServiceClient).toBe(
          accessTokenServiceClientMock.mock.instances[0],
        );
        expect(secondAccessTokenServiceClient).toBe(
          firstAccessTokenServiceClient,
        );
      });

      it('should bind the self-service client as a singleton', () => {
        expect(firstUserSelfServiceClient).toBe(
          userSelfServiceClientMock.mock.instances[0],
        );
        expect(secondUserSelfServiceClient).toBe(firstUserSelfServiceClient);
      });
    });
  });
});
