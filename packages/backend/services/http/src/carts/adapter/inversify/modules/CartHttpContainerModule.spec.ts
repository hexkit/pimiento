import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  CartServiceClient,
  CartShippingOptionServiceClient,
} from '@pimiento/backend-cart-grpc';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { CartHttpController } from '../../http/controllers/CartHttpController.js';
import { CartItemHttpController } from '../../http/controllers/CartItemHttpController.js';
import { CartShippingMethodHttpController } from '../../http/controllers/CartShippingMethodHttpController.js';
import { CartShippingOptionHttpController } from '../../http/controllers/CartShippingOptionHttpController.js';
import { CartHttpContainerModule } from './CartHttpContainerModule.js';

const MAXIMUM_CART_ANSWER_BYTES: number = 16_777_216;

const {
  cartServiceClientMock,
  cartShippingOptionServiceClientMock,
  createInsecureMock,
  insecureCredentialsFixture,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    cartServiceClientMock: vitest.fn(function CartServiceClient(): void {}),
    cartShippingOptionServiceClientMock: vitest.fn(
      function CartShippingOptionServiceClient(): void {},
    ),
    createInsecureMock: vitest.fn(() => insecureCredentials),
    insecureCredentialsFixture: insecureCredentials,
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(import('@pimiento/backend-cart-grpc'), async (importOriginal) => ({
  ...(await importOriginal()),
  CartServiceClient:
    cartServiceClientMock as unknown as typeof CartServiceClient,
  CartShippingOptionServiceClient:
    cartShippingOptionServiceClientMock as unknown as typeof CartShippingOptionServiceClient,
}));

describe(CartHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container
          .bind(AccessTokenServiceClient)
          .toConstantValue({} as unknown as AccessTokenServiceClient);
        container
          .bind(StoreServiceClient)
          .toConstantValue({} as unknown as StoreServiceClient);
        container.load(new CartHttpContainerModule());

        container.get(CartServiceClient);
        container.get(CartShippingOptionServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one cart client for the cart gRPC address that receives 16 MiB', () => {
        expect(cartServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.cartGrpcAddress,
          insecureCredentialsFixture,
          { 'grpc.max_receive_message_length': MAXIMUM_CART_ANSWER_BYTES },
        );
      });

      it('should build one cart shipping option client for the cart gRPC address that receives 16 MiB', () => {
        expect(
          cartShippingOptionServiceClientMock,
        ).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.cartGrpcAddress,
          insecureCredentialsFixture,
          { 'grpc.max_receive_message_length': MAXIMUM_CART_ANSWER_BYTES },
        );
      });

      it.each<[string, Newable<object>]>([
        ['CartHttpController', CartHttpController],
        ['CartItemHttpController', CartItemHttpController],
        ['CartShippingMethodHttpController', CartShippingMethodHttpController],
        ['CartShippingOptionHttpController', CartShippingOptionHttpController],
        ['CartServiceClient', CartServiceClient],
        ['CartShippingOptionServiceClient', CartShippingOptionServiceClient],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          expect(container.get(serviceIdentifier)).toBe(
            container.get(serviceIdentifier),
          );
        },
      );
    });
  });
});
