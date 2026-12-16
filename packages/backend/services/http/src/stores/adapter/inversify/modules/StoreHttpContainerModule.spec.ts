import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';
import { StoreHttpContainerModule } from './StoreHttpContainerModule.js';

const {
  createInsecureMock,
  insecureCredentialsFixture,
  storeServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    insecureCredentialsFixture: insecureCredentials,
    storeServiceClientMock: vitest.fn(function StoreServiceClient(): void {}),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(
  import('@pimiento/backend-store-store-grpc'),
  async (importOriginal) => ({
    ...(await importOriginal()),
    StoreServiceClient:
      storeServiceClientMock as unknown as typeof StoreServiceClient,
  }),
);

describe(StoreHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;
      let firstStoreServiceClient: StoreServiceClient;
      let secondStoreServiceClient: StoreServiceClient;
      let firstStoreHttpController: StoreHttpController;
      let secondStoreHttpController: StoreHttpController;

      beforeAll(() => {
        container = new Container();

        container
          .bind(AccessTokenServiceClient)
          .toConstantValue(Symbol() as unknown as AccessTokenServiceClient);
        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container.load(new StoreHttpContainerModule());

        firstStoreServiceClient = container.get(StoreServiceClient);
        secondStoreServiceClient = container.get(StoreServiceClient);
        firstStoreHttpController = container.get(StoreHttpController);
        secondStoreHttpController = container.get(StoreHttpController);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one store client for the store gRPC address with insecure credentials', () => {
        expect(storeServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.storeGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should bind the store client as a singleton', () => {
        expect(firstStoreServiceClient).toBe(
          storeServiceClientMock.mock.instances[0],
        );
        expect(secondStoreServiceClient).toBe(firstStoreServiceClient);
      });

      it('should bind StoreHttpController as a singleton', () => {
        expect(firstStoreHttpController).toBeInstanceOf(StoreHttpController);
        expect(secondStoreHttpController).toBe(firstStoreHttpController);
      });
    });
  });
});
