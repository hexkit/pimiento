import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  Server,
  ServerCredentials,
  type handleUnaryCall,
  type sendUnaryData,
  type ServerUnaryCall,
} from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { createNoopMeter, type Meter } from '@opentelemetry/api';
import {
  AccessTokenServiceClient,
  AccessTokenServiceService,
} from '@pimiento/backend-auth-user-grpc';
import {
  type Cart,
  CartServiceService,
  CartShippingOptionServiceService,
} from '@pimiento/backend-cart-grpc';
import { type Problem } from '@pimiento/backend-http';
import { meterProviderIdentifier } from '@pimiento/backend-metrics';
import {
  StoreServiceClient,
  StoreServiceService,
} from '@pimiento/backend-store-store-grpc';
import { type Hono } from 'hono';
import { Container } from 'inversify';

import { CartFixtures } from '../carts/adapter/http/fixtures/CartFixtures.js';
import { CartHttpContainerModule } from '../carts/adapter/inversify/modules/CartHttpContainerModule.js';
import { HttpEnvironmentFixtures } from '../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { loggerServiceIdentifier } from '../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpContainerModule } from '../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { StoreFixtures } from '../stores/adapter/http/fixtures/StoreFixtures.js';
import { StoreHttpContainerModule } from '../stores/adapter/inversify/modules/StoreHttpContainerModule.js';
import { AccessTokenFixtures } from '../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../users/adapter/http/fixtures/UserFixtures.js';
import { AuthenticatedUserGuard } from '../users/adapter/http/guards/AuthenticatedUserGuard.js';
import { AuthGrpcClientContainerModule } from '../users/adapter/inversify/modules/AuthGrpcClientContainerModule.js';
import { buildHttpApp } from './buildHttpApp.js';

const CART_PATH: string = `/v1/carts/${CartFixtures.any.id}`;
const CONNECTION_ADDRESS: string = '203.0.113.7';
const DEFAULT_GRPC_RECEIVE_LIMIT_BYTES: number = 4_194_304;
const LONG_TITLE_LENGTH: number = 600_000;
const CARTS_IN_A_PAGE: number = 10;

type RequestLog = [string, unknown][];

interface HttpAnswer {
  body: unknown;
  status: number;
  text: string;
}

function answerWith<TResponse>(
  requestLog: RequestLog,
  method: string,
  buildResponse: () => TResponse,
): handleUnaryCall<unknown, TResponse> {
  return (
    call: ServerUnaryCall<unknown, TResponse>,
    callback: sendUnaryData<TResponse>,
  ): void => {
    requestLog.push([method, call.request]);
    callback(null, buildResponse());
  };
}

async function startServer(server: Server): Promise<string> {
  const port: number = await new Promise<number>(
    (resolve: (port: number) => void, reject: (error: Error) => void): void => {
      server.bindAsync(
        '127.0.0.1:0',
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

  return `127.0.0.1:${port.toString()}`;
}

function buildProblem(
  code: Problem['code'],
  status: number,
  title: string,
): Problem {
  return { code, status, title, type: 'about:blank' };
}

describe('cart HTTP API', () => {
  let app: Hono;
  let cartFixtures: Cart[];
  let container: Container;
  let isCartFound: boolean;
  let isStoreFound: boolean;
  let requestLog: RequestLog;
  let server: Server;

  async function handle(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<HttpAnswer> {
    requestLog.length = 0;

    const response: Response = await app.request(
      path,
      {
        headers: {
          authorization: `Bearer ${AccessTokenFixtures.any}`,
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      },
      { incoming: { socket: { remoteAddress: CONNECTION_ADDRESS } } },
    );
    const text: string = await response.text();

    return {
      body: text === '' ? undefined : (JSON.parse(text) as unknown),
      status: response.status,
      text,
    };
  }

  function findCartRequests(): RequestLog {
    return requestLog.filter(
      ([method]: [string, unknown]): boolean => method !== 'authenticate',
    );
  }

  beforeAll(async () => {
    cartFixtures = [CartFixtures.any];
    isCartFound = true;
    isStoreFound = true;
    requestLog = [];
    server = new Server();

    server.addService(AccessTokenServiceService, {
      authenticate: answerWith(requestLog, 'authenticate', () => ({
        user: UserFixtures.any,
      })),
    });
    server.addService(CartServiceService, {
      addItems: answerWith(requestLog, 'addItems', () => ({})),
      create: answerWith(requestLog, 'create', () => ({
        cart: CartFixtures.any,
      })),
      findMany: answerWith(requestLog, 'findMany', () => ({
        carts: cartFixtures,
      })),
      findOne: answerWith(requestLog, 'findOne', () =>
        isCartFound ? { cart: CartFixtures.any } : {},
      ),
      update: answerWith(requestLog, 'update', () => ({})),
    });
    server.addService(CartShippingOptionServiceService, {
      findMany: answerWith(requestLog, 'findShippingOptions', () => ({
        cartShippingOptions: [],
      })),
    });
    server.addService(StoreServiceService, {
      findMany: answerWith(requestLog, 'findStores', () => ({
        stores: [StoreFixtures.any],
      })),
      findOne: answerWith(requestLog, 'findStore', () =>
        isStoreFound ? { store: StoreFixtures.any } : {},
      ),
    });

    const address: string = await startServer(server);
    const httpEnvironment: HttpEnvironment = {
      ...HttpEnvironmentFixtures.withAllowedOriginApp,
      authGrpcAddress: address,
      cartGrpcAddress: address,
      storeGrpcAddress: address,
    };
    const loggerMock: Logger = {
      error: vitest.fn(),
      info: vitest.fn(),
      warn: vitest.fn(),
    } as Partial<Logger> as Logger;

    container = new Container();
    container.bind(loggerServiceIdentifier).toConstantValue(loggerMock);
    container.bind(meterProviderIdentifier).toConstantValue({
      getMeter: (): Meter => createNoopMeter(),
    });
    container.bind(HttpEnvironmentService).toConstantValue({
      get: (): HttpEnvironment => httpEnvironment,
    } as HttpEnvironmentService);
    container.bind(AuthenticatedUserGuard).toSelf().inSingletonScope();
    container.load(
      new AuthGrpcClientContainerModule(),
      new CartHttpContainerModule(),
      new ProblemHttpContainerModule(),
      new StoreHttpContainerModule(),
    );

    app = await buildHttpApp(container, httpEnvironment, loggerMock);
  });

  afterAll(() => {
    container.get(AccessTokenServiceClient).close();
    container.get(StoreServiceClient).close();
    server.forceShutdown();
  });

  describe('when called, and a user creates a cart', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await handle('POST', '/v1/carts', {
        countryCode: 'ES',
        storeId: CartFixtures.any.storeId,
      });
    });

    it('should ask for the store, and then send the user of the access token', () => {
      expect(findCartRequests()).toStrictEqual([
        [
          'findStore',
          {
            filters: {
              ids: [CartFixtures.any.storeId],
              nameLike: undefined,
            },
            pagination: undefined,
          },
        ],
        [
          'create',
          {
            countryCode: 'ES',
            storeId: CartFixtures.any.storeId,
            userId: UserFixtures.any.id,
          },
        ],
      ]);
    });

    it('should answer 201 with the cart', () => {
      expect(answer).toStrictEqual({
        body: CartFixtures.anyHttpCart,
        status: 201,
        text: expect.any(String),
      });
    });
  });

  describe('when called, and a user creates a cart in an unknown store', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      isStoreFound = false;
      answer = await handle('POST', '/v1/carts', {
        countryCode: 'ES',
        storeId: CartFixtures.any.storeId,
      });
    });

    afterAll(() => {
      isStoreFound = true;
    });

    it('should create nothing', () => {
      expect(
        findCartRequests().map(([method]: [string, unknown]): string => method),
      ).toStrictEqual(['findStore']);
    });

    it('should answer 404 with store-not-found', () => {
      expect(answer).toStrictEqual({
        body: buildProblem('store-not-found', 404, 'Not Found'),
        status: 404,
        text: expect.any(String),
      });
    });
  });

  describe.each<[string, string, string, unknown]>([
    [
      'a creation with a user',
      'POST',
      '/v1/carts',
      {
        countryCode: 'ES',
        storeId: CartFixtures.any.storeId,
        userId: UserFixtures.withAnotherId.id,
      },
    ],
    [
      'an update with a completion date',
      'PATCH',
      CART_PATH,
      { completedAt: '2026-12-30T11:00:00.000Z' },
    ],
    ['an update without changes', 'PATCH', CART_PATH, {}],
    [
      'an item without units',
      'POST',
      `${CART_PATH}/items`,
      { productVariantId: 'a', quantity: 0 },
    ],
    [
      'an item of 1000 units',
      'POST',
      `${CART_PATH}/items`,
      { productVariantId: 'a', quantity: 1000 },
    ],
    ['a page size of 11', 'GET', '/v1/carts?pageSize=11', undefined],
    ['a user parameter', 'GET', '/v1/carts?userIds=a', undefined],
    ['an isCompleted of yes', 'GET', '/v1/carts?isCompleted=yes', undefined],
  ])(
    'when called, and %s is sent',
    (_: string, method: string, path: string, body: unknown) => {
      let answer: HttpAnswer;

      beforeAll(async () => {
        answer = await handle(method, path, body);
      });

      it('should not call the cart service', () => {
        expect(findCartRequests()).toStrictEqual([]);
      });

      it('should answer 400 with invalid-request', () => {
        expect(answer).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          status: 400,
          text: expect.any(String),
        });
      });
    },
  );

  describe('when called, and a user lists the open cart in a store', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await handle(
        'GET',
        `/v1/carts?storeIds=${CartFixtures.any.storeId}&isCompleted=false`,
      );
    });

    it('should ask for the open carts of the user in the store', () => {
      expect(findCartRequests()).toStrictEqual([
        [
          'findMany',
          {
            filters: {
              ids: [],
              isCompleted: false,
              storeIds: [CartFixtures.any.storeId],
              userIds: [UserFixtures.any.id],
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'findStores',
          {
            filters: {
              ids: [CartFixtures.any.storeId],
              nameLike: undefined,
            },
            pagination: undefined,
          },
        ],
      ]);
    });

    it('should answer 200 with the page', () => {
      expect(answer.status).toBe(200);
      expect(answer.body).toStrictEqual({
        items: [CartFixtures.anyHttpCart],
        page: 1,
        pageSize: 10,
      });
    });

    it('should not answer a stock code', () => {
      expect(answer.text).not.toContain('sku');
    });
  });

  describe('when called, and the page is larger than the default limit of a gRPC client', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      const [item]: Cart['items'] = CartFixtures.any.items;

      cartFixtures = Array.from({ length: CARTS_IN_A_PAGE }, (): Cart => ({
        ...CartFixtures.any,
        items: [
          {
            ...(item as Cart['items'][number]),
            productTitle: 'a'.repeat(LONG_TITLE_LENGTH),
          },
        ],
      }));

      answer = await handle('GET', '/v1/carts');
    });

    afterAll(() => {
      cartFixtures = [CartFixtures.any];
    });

    it('should answer 200 with every cart', () => {
      expect(answer.status).toBe(200);
      expect(answer.text.length).toBeGreaterThan(
        DEFAULT_GRPC_RECEIVE_LIMIT_BYTES,
      );
    });
  });

  describe('when called, and a user clears one address and keeps the other', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await handle('PATCH', CART_PATH, { shippingAddress: null });
    });

    it('should send a change without a value for the cleared address only', () => {
      expect(findCartRequests()).toStrictEqual([
        [
          'update',
          {
            billingAddress: undefined,
            countryCode: undefined,
            id: CartFixtures.any.id,
            shippingAddress: { value: undefined },
            userId: UserFixtures.any.id,
          },
        ],
      ]);
    });

    it('should answer 204 without a body', () => {
      expect(answer).toStrictEqual({ body: undefined, status: 204, text: '' });
    });
  });

  describe.each<[string, boolean, number, unknown]>([
    [
      'a cart of the user has no shipping options',
      true,
      200,
      { items: [], page: 1, pageSize: 10 },
    ],
    [
      'the user has no such cart',
      false,
      404,
      buildProblem('cart-not-found', 404, 'Not Found'),
    ],
  ])(
    'when called, and %s',
    (
      _: string,
      isCartFoundFixture: boolean,
      expectedStatus: number,
      expectedBody: unknown,
    ) => {
      let answer: HttpAnswer;

      beforeAll(async () => {
        isCartFound = isCartFoundFixture;

        answer = await handle('GET', `${CART_PATH}/shipping-options`);
      });

      it('should ask for the cart of the user', () => {
        expect(findCartRequests()).toStrictEqual([
          [
            'findShippingOptions',
            {
              filters: {
                cartId: CartFixtures.any.id,
                ids: [],
                userId: UserFixtures.any.id,
              },
              pagination: { page: 1, pageSize: 10 },
            },
          ],
          [
            'findOne',
            {
              filters: {
                ids: [CartFixtures.any.id],
                isCompleted: undefined,
                storeIds: [],
                userIds: [UserFixtures.any.id],
              },
              pagination: undefined,
            },
          ],
        ]);
      });

      it(`should answer ${expectedStatus.toString()}`, () => {
        expect(answer).toStrictEqual({
          body: expectedBody,
          status: expectedStatus,
          text: expect.any(String),
        });
      });
    },
  );
});
