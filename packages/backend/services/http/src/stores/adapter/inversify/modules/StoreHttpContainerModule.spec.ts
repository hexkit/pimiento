import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';
import { StoreManagerHttpController } from '../../http/controllers/StoreManagerHttpController.js';
import { AnyStoreManagerOrAdminUserGuard } from '../../http/guards/AnyStoreManagerOrAdminUserGuard.js';
import { StoreManagerOrAdminUserGuard } from '../../http/guards/StoreManagerOrAdminUserGuard.js';
import { StoreHttpContainerModule } from './StoreHttpContainerModule.js';

const {
  createInsecureMock,
  insecureCredentialsFixture,
  storeManagerServiceClientMock,
  storeServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    insecureCredentialsFixture: insecureCredentials,
    storeManagerServiceClientMock: vitest.fn(
      function StoreManagerServiceClient(): void {},
    ),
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
    StoreManagerServiceClient:
      storeManagerServiceClientMock as unknown as typeof StoreManagerServiceClient,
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
      let firstStoreManagerServiceClient: StoreManagerServiceClient;
      let secondStoreManagerServiceClient: StoreManagerServiceClient;
      let firstStoreManagerHttpController: StoreManagerHttpController;
      let secondStoreManagerHttpController: StoreManagerHttpController;
      let firstStoreManagerOrAdminUserGuard: StoreManagerOrAdminUserGuard;
      let secondStoreManagerOrAdminUserGuard: StoreManagerOrAdminUserGuard;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container
          .bind(AccessTokenServiceClient)
          .toConstantValue(Symbol() as unknown as AccessTokenServiceClient);
        container.load(new StoreHttpContainerModule());

        firstStoreServiceClient = container.get(StoreServiceClient);
        secondStoreServiceClient = container.get(StoreServiceClient);
        firstStoreHttpController = container.get(StoreHttpController);
        secondStoreHttpController = container.get(StoreHttpController);
        firstStoreManagerServiceClient = container.get(
          StoreManagerServiceClient,
        );
        secondStoreManagerServiceClient = container.get(
          StoreManagerServiceClient,
        );
        firstStoreManagerHttpController = container.get(
          StoreManagerHttpController,
        );
        secondStoreManagerHttpController = container.get(
          StoreManagerHttpController,
        );
        firstStoreManagerOrAdminUserGuard = container.get(
          StoreManagerOrAdminUserGuard,
        );
        secondStoreManagerOrAdminUserGuard = container.get(
          StoreManagerOrAdminUserGuard,
        );
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should bind AnyStoreManagerOrAdminUserGuard as a singleton', () => {
        expect(container.get(AnyStoreManagerOrAdminUserGuard)).toBe(
          container.get(AnyStoreManagerOrAdminUserGuard),
        );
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

      it('should build one store manager client for the store gRPC address with insecure credentials', () => {
        expect(storeManagerServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.storeGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should bind the store manager client as a singleton', () => {
        expect(firstStoreManagerServiceClient).toBe(
          storeManagerServiceClientMock.mock.instances[0],
        );
        expect(secondStoreManagerServiceClient).toBe(
          firstStoreManagerServiceClient,
        );
      });

      it('should bind StoreManagerHttpController as a singleton', () => {
        expect(firstStoreManagerHttpController).toBeInstanceOf(
          StoreManagerHttpController,
        );
        expect(secondStoreManagerHttpController).toBe(
          firstStoreManagerHttpController,
        );
      });

      it('should bind StoreManagerOrAdminUserGuard as a singleton', () => {
        expect(firstStoreManagerOrAdminUserGuard).toBeInstanceOf(
          StoreManagerOrAdminUserGuard,
        );
        expect(secondStoreManagerOrAdminUserGuard).toBe(
          firstStoreManagerOrAdminUserGuard,
        );
      });

      it('should bind StoreHttpController as a singleton', () => {
        expect(firstStoreHttpController).toBeInstanceOf(StoreHttpController);
        expect(secondStoreHttpController).toBe(firstStoreHttpController);
      });
    });
  });
});
