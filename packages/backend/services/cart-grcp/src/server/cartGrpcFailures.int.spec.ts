import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import 'reflect-metadata';

import {
  credentials,
  type Server,
  ServerCredentials,
  status,
} from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  CartManagementInputPort,
  CartAlreadyCompletedError,
  CartAlreadyOpenError,
  CartAmountChangedError,
  CartChangedError,
  CartCountryChangedError,
  CartCountryMismatchError,
  CartFindQueryInvalidError,
  CartInvalidError,
  CartItemNotFoundError,
  CartLimitReachedError,
  CartNotCompletableError,
  CartNotFoundError,
  CartPersistenceUnavailableError,
  CartShippingMethodNotFoundError,
  CountryNotServedError,
  FulfillmentServiceUnavailableError,
  PriceServiceUnavailableError,
  ProductServiceUnavailableError,
  ProductVariantNotFoundError,
  ProductVariantNotPricedError,
  ProductVariantNotShippableError,
  ShippingOptionNotAvailableError,
  ShippingOptionNotFoundError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
  TaxServiceUnavailableError,
  UserDirectoryUnavailableError,
  UserEntityRefPersistenceUnavailableError,
  UserNotFoundError,
} from '@pimiento/backend-cart-application';
import {
  cartErrorDomain,
  CartErrorReason,
  type CartFindQuery,
  CartServiceClient,
  type FindManyCartResponse,
} from '@pimiento/backend-cart-grpc';
import {
  callGrpcUnary,
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';
import { Container } from 'inversify';

import { CartGrpcContainerModule } from '../carts/adapter/inversify/modules/CartGrpcContainerModule.js';
import { ErrorGrpcContainerModule } from '../errors/adapter/inversify/modules/ErrorGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../logger/application/ports/loggerServiceIdentifier.js';

const CALL_TIMEOUT_MILLISECONDS: number = 5000;
const LOCAL_ADDRESS: string = '127.0.0.1:0';

interface ReceivedFailure {
  code: status | undefined;
  domain: string | undefined;
  reason: string | undefined;
}

describe('the failures of the cart gRPC service', () => {
  let cartServiceClient: CartServiceClient;
  let findManyMock: Mock<() => Promise<never>>;
  let server: Server;

  async function receiveFailure(error: Error): Promise<ReceivedFailure> {
    findManyMock.mockRejectedValueOnce(error);

    const failure: unknown = await callGrpcUnary<
      CartFindQuery,
      FindManyCartResponse
    >(
      cartServiceClient.findMany.bind(cartServiceClient),
      {},
      CALL_TIMEOUT_MILLISECONDS,
    ).catch((thrown: unknown): unknown => thrown);

    if (!isGrpcServiceError(failure)) {
      throw new Error('Expected a gRPC failure', { cause: failure });
    }

    const details: GrpcErrorDetails | undefined = readGrpcErrorDetails(
      failure.metadata,
    );

    return {
      code: failure.code,
      domain: details?.domain,
      reason: details?.reason,
    };
  }

  beforeAll(async () => {
    const container: Container = new Container();
    const logger: Logger = {
      debug: vitest.fn(),
      error: vitest.fn(),
      info: vitest.fn(),
      warn: vitest.fn(),
    } as Partial<Logger> as Logger;

    findManyMock = vitest.fn();
    container.bind(loggerServiceIdentifier).toConstantValue(logger);
    container.bind(CartManagementInputPort).toConstantValue({
      findMany: findManyMock,
    } as Partial<CartManagementInputPort> as CartManagementInputPort);
    container.load(
      new ErrorGrpcContainerModule(),
      new CartGrpcContainerModule(),
    );

    server = await new InversifyGrpcJsAdapter(container, { logger }).build();

    const port: number = await new Promise<number>(
      (
        resolve: (port: number) => void,
        reject: (error: Error) => void,
      ): void => {
        server.bindAsync(
          LOCAL_ADDRESS,
          ServerCredentials.createInsecure(),
          (error: Error | null, boundPort: number): void => {
            if (error === null) {
              resolve(boundPort);
            } else {
              reject(error);
            }
          },
        );
      },
    );

    cartServiceClient = new CartServiceClient(
      `127.0.0.1:${String(port)}`,
      credentials.createInsecure(),
    );
  });

  afterAll(() => {
    cartServiceClient.close();
    server.forceShutdown();
  });

  it.each<[string, Error, status, CartErrorReason]>([
    [
      'a CartInvalidError',
      new CartInvalidError(),
      status.INVALID_ARGUMENT,
      CartErrorReason.INVALID_CART,
    ],
    [
      'a CartFindQueryInvalidError',
      new CartFindQueryInvalidError(),
      status.INVALID_ARGUMENT,
      CartErrorReason.INVALID_CART_QUERY,
    ],
    [
      'a CartNotFoundError',
      new CartNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.CART_NOT_FOUND,
    ],
    [
      'a CartItemNotFoundError',
      new CartItemNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.CART_ITEM_NOT_FOUND,
    ],
    [
      'a CartShippingMethodNotFoundError',
      new CartShippingMethodNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.CART_SHIPPING_METHOD_NOT_FOUND,
    ],
    [
      'a StoreNotFoundError',
      new StoreNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.STORE_NOT_FOUND,
    ],
    [
      'a UserNotFoundError',
      new UserNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.USER_NOT_FOUND,
    ],
    [
      'a ProductVariantNotFoundError',
      new ProductVariantNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.PRODUCT_VARIANT_NOT_FOUND,
    ],
    [
      'a ShippingOptionNotFoundError',
      new ShippingOptionNotFoundError(),
      status.NOT_FOUND,
      CartErrorReason.SHIPPING_OPTION_NOT_FOUND,
    ],
    [
      'a CartAlreadyOpenError',
      new CartAlreadyOpenError(),
      status.ALREADY_EXISTS,
      CartErrorReason.CART_ALREADY_OPEN,
    ],
    [
      'a CartAlreadyCompletedError',
      new CartAlreadyCompletedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_ALREADY_COMPLETED,
    ],
    [
      'a CartChangedError',
      new CartChangedError(),
      status.ABORTED,
      CartErrorReason.CART_CHANGED,
    ],
    [
      'a CartCountryChangedError',
      new CartCountryChangedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_COUNTRY_CHANGED,
    ],
    [
      'a CartCountryMismatchError',
      new CartCountryMismatchError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_COUNTRY_MISMATCH,
    ],
    [
      'a CartLimitReachedError',
      new CartLimitReachedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_LIMIT_REACHED,
    ],
    [
      'a CountryNotServedError',
      new CountryNotServedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.COUNTRY_NOT_SERVED,
    ],
    [
      'a ProductVariantNotPricedError',
      new ProductVariantNotPricedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.PRODUCT_VARIANT_NOT_PRICED,
    ],
    [
      'a ProductVariantNotShippableError',
      new ProductVariantNotShippableError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.PRODUCT_VARIANT_NOT_SHIPPABLE,
    ],
    [
      'a ShippingOptionNotAvailableError',
      new ShippingOptionNotAvailableError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.SHIPPING_OPTION_NOT_AVAILABLE,
    ],
    [
      'a CartNotCompletableError',
      new CartNotCompletableError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_NOT_COMPLETABLE,
    ],
    [
      'a CartAmountChangedError',
      new CartAmountChangedError(),
      status.FAILED_PRECONDITION,
      CartErrorReason.CART_AMOUNT_CHANGED,
    ],
    [
      'a StoreDirectoryUnavailableError',
      new StoreDirectoryUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.STORE_DIRECTORY_UNAVAILABLE,
    ],
    [
      'a UserDirectoryUnavailableError',
      new UserDirectoryUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.USER_DIRECTORY_UNAVAILABLE,
    ],
    [
      'a ProductServiceUnavailableError',
      new ProductServiceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.PRODUCT_SERVICE_UNAVAILABLE,
    ],
    [
      'a PriceServiceUnavailableError',
      new PriceServiceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.PRICE_SERVICE_UNAVAILABLE,
    ],
    [
      'a FulfillmentServiceUnavailableError',
      new FulfillmentServiceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.FULFILLMENT_SERVICE_UNAVAILABLE,
    ],
    [
      'a TaxServiceUnavailableError',
      new TaxServiceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.TAX_SERVICE_UNAVAILABLE,
    ],
    [
      'a CartPersistenceUnavailableError',
      new CartPersistenceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.CART_DATABASE_UNAVAILABLE,
    ],
    [
      'a StoreEntityRefPersistenceUnavailableError',
      new StoreEntityRefPersistenceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.CART_DATABASE_UNAVAILABLE,
    ],
    [
      'a UserEntityRefPersistenceUnavailableError',
      new UserEntityRefPersistenceUnavailableError(),
      status.UNAVAILABLE,
      CartErrorReason.CART_DATABASE_UNAVAILABLE,
    ],
  ])(
    'should send %s with its status code and reason',
    async (
      _: string,
      errorFixture: Error,
      code: status,
      reason: CartErrorReason,
    ) => {
      await expect(receiveFailure(errorFixture)).resolves.toStrictEqual({
        code,
        domain: cartErrorDomain,
        reason,
      });
    },
  );

  it('should send an unexpected failure without details', async () => {
    await expect(
      receiveFailure(new Error('unexpected')),
    ).resolves.toStrictEqual({
      code: status.INTERNAL,
      domain: undefined,
      reason: undefined,
    });
  });
});
