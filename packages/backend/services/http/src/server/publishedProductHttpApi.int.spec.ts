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
import { meterProviderIdentifier } from '@pimiento/backend-metrics';
import {
  CurrencyServiceService,
  PriceRegionCountryServiceService,
  PriceRegionServiceService,
} from '@pimiento/backend-price-currency-grpc';
import {
  type ProductImage,
  type ProductOptionValue,
  type PublishedProduct,
  type PublishedProductOption,
  PublishedProductServiceClient,
  PublishedProductServiceService,
  PublishedProductVariantServiceClient,
  PublishedProductVariantServiceService,
} from '@pimiento/backend-product-grpc';
import {
  StoreServiceClient,
  StoreServiceService,
} from '@pimiento/backend-store-store-grpc';
import { type Hono } from 'hono';
import { Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { loggerServiceIdentifier } from '../logger/application/ports/loggerServiceIdentifier.js';
import { PriceFixtures } from '../prices/adapter/http/fixtures/PriceFixtures.js';
import { PriceHttpContainerModule } from '../prices/adapter/inversify/modules/PriceHttpContainerModule.js';
import { ProblemHttpContainerModule } from '../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { PublishedProductFixtures } from '../products/adapter/http/fixtures/PublishedProductFixtures.js';
import { ProductHttpContainerModule } from '../products/adapter/inversify/modules/ProductHttpContainerModule.js';
import { StoreFixtures } from '../stores/adapter/http/fixtures/StoreFixtures.js';
import { StoreHttpContainerModule } from '../stores/adapter/inversify/modules/StoreHttpContainerModule.js';
import { AuthGrpcClientContainerModule } from '../users/adapter/inversify/modules/AuthGrpcClientContainerModule.js';
import { buildHttpApp } from './buildHttpApp.js';

const CONNECTION_ADDRESS: string = '203.0.113.7';
const FOUR_BYTE_CHARACTER: string = '🧵';
const PRODUCTS_IN_A_PAGE: number = 5;
const STORE_PATH: string = `/v1/stores/${StoreFixtures.any.id}`;
const PRODUCTS_PATH: string = `${STORE_PATH}/published-products`;
const VARIANTS_PATH: string = `${PRODUCTS_PATH}/${PublishedProductFixtures.any.id}/variants`;

const MAXIMUM_DESCRIPTION_CHARACTERS: number = 10_000;
const MAXIMUM_IMAGES: number = 50;
const MAXIMUM_OPTIONS: number = 25;
const MAXIMUM_TITLE_CHARACTERS: number = 255;
const MAXIMUM_URL_CHARACTERS: number = 2048;
const MAXIMUM_VALUE_CHARACTERS: number = 128;
const MAXIMUM_VALUES: number = 100;

interface HttpAnswer {
  body: unknown;
  status: number;
}

function answerWith<TResponse>(
  response: TResponse,
): handleUnaryCall<unknown, TResponse> {
  return (
    _call: ServerUnaryCall<unknown, TResponse>,
    callback: sendUnaryData<TResponse>,
  ): void => {
    callback(null, response);
  };
}

function buildProductAtEveryLimit(): PublishedProduct {
  const url: string = `https://cdn.example.com/${FOUR_BYTE_CHARACTER.repeat(MAXIMUM_URL_CHARACTERS)}`;

  return {
    ...PublishedProductFixtures.any,
    description: FOUR_BYTE_CHARACTER.repeat(MAXIMUM_DESCRIPTION_CHARACTERS),
    images: Array.from(
      { length: MAXIMUM_IMAGES },
      (_: unknown, rank: number): ProductImage => ({
        id: PublishedProductFixtures.any.id,
        rank,
        url,
      }),
    ),
    options: Array.from(
      { length: MAXIMUM_OPTIONS },
      (): PublishedProductOption => ({
        id: PublishedProductFixtures.any.id,
        title: FOUR_BYTE_CHARACTER.repeat(MAXIMUM_VALUE_CHARACTERS),
        values: Array.from(
          { length: MAXIMUM_VALUES },
          (_: unknown, rank: number): ProductOptionValue => ({
            id: PublishedProductFixtures.any.id,
            rank,
            value: FOUR_BYTE_CHARACTER.repeat(MAXIMUM_VALUE_CHARACTERS),
          }),
        ),
      }),
    ),
    subtitle: FOUR_BYTE_CHARACTER.repeat(MAXIMUM_TITLE_CHARACTERS),
    thumbnail: url,
    title: FOUR_BYTE_CHARACTER.repeat(MAXIMUM_TITLE_CHARACTERS),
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

describe('published product HTTP API', () => {
  let app: Hono;
  let container: Container;
  let server: Server;

  async function getAsAnyone(path: string): Promise<HttpAnswer> {
    const response: Response = await app.request(path, undefined, {
      incoming: { socket: { remoteAddress: CONNECTION_ADDRESS } },
    });

    return {
      body: await response.json(),
      status: response.status,
    };
  }

  beforeAll(async () => {
    server = new Server({ 'grpc.max_send_message_length': -1 });

    server.addService(StoreServiceService, {
      findOne: answerWith({ store: StoreFixtures.any }),
    });
    server.addService(PublishedProductServiceService, {
      findMany: answerWith({
        publishedProducts: Array.from(
          { length: PRODUCTS_IN_A_PAGE },
          buildProductAtEveryLimit,
        ),
      }),
      findOne: answerWith({ publishedProduct: buildProductAtEveryLimit() }),
    });
    server.addService(PublishedProductVariantServiceService, {
      findMany: answerWith({
        publishedProductVariants: [PublishedProductFixtures.anyVariant],
      }),
    });
    server.addService(PriceRegionCountryServiceService, {
      findMany: answerWith({
        priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
      }),
    });
    server.addService(PriceRegionServiceService, {
      findMany: answerWith({ priceRegions: [PriceFixtures.anyPriceRegion] }),
    });
    server.addService(CurrencyServiceService, {
      findMany: answerWith({
        currencies: [{ ...PriceFixtures.anyCurrency, code: 'eur' }],
      }),
    });

    const address: string = await startServer(server);
    const httpEnvironment: HttpEnvironment = {
      ...HttpEnvironmentFixtures.withAllowedOriginApp,
      authGrpcAddress: address,
      priceGrpcAddress: address,
      productGrpcAddress: address,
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
    container.load(
      new AuthGrpcClientContainerModule(),
      new PriceHttpContainerModule(),
      new ProblemHttpContainerModule(),
      new ProductHttpContainerModule(),
      new StoreHttpContainerModule(),
    );

    app = await buildHttpApp(container, httpEnvironment, loggerMock);
  });

  afterAll(() => {
    container.get(PublishedProductServiceClient).close();
    container.get(PublishedProductVariantServiceClient).close();
    container.get(StoreServiceClient).close();
    server.forceShutdown();
  });

  describe('when called without an access token, and a page of products at every limit is read', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await getAsAnyone(PRODUCTS_PATH);
    });

    it('should answer 200 with every product and the default page size', () => {
      expect(answer).toStrictEqual({
        body: {
          items: expect.objectContaining({ length: PRODUCTS_IN_A_PAGE }),
          page: 1,
          pageSize: PRODUCTS_IN_A_PAGE,
        },
        status: 200,
      });
    });
  });

  describe('when called without an access token, and the variants of a product are read', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await getAsAnyone(VARIANTS_PATH);
    });

    it('should answer 200 with the variants', () => {
      expect(answer).toStrictEqual({
        body: {
          items: [PublishedProductFixtures.anyHttpVariant],
          page: 1,
          pageSize: 10,
        },
        status: 200,
      });
    });
  });

  describe('when called without an access token, and the countries of a store are read', () => {
    let answer: HttpAnswer;

    beforeAll(async () => {
      answer = await getAsAnyone(
        `${STORE_PATH}/countries?countryCodes=ES&countryCodes=FR`,
      );
    });

    it('should answer 200', () => {
      expect(answer.status).toBe(200);
    });
  });

  describe.each<[string, string]>([
    ['a page size of 6 products', `${PRODUCTS_PATH}?pageSize=6`],
    ['a page size of 51 variants', `${VARIANTS_PATH}?pageSize=51`],
    ['an unknown product parameter', `${PRODUCTS_PATH}?status=draft`],
    ['a country in lower case', `${STORE_PATH}/countries?countryCodes=es`],
  ])('having %s', (_: string, pathFixture: string) => {
    describe('when called', () => {
      let answer: HttpAnswer;

      beforeAll(async () => {
        answer = await getAsAnyone(pathFixture);
      });

      it('should answer 400 with invalid-request', () => {
        expect(answer).toStrictEqual({
          body: expect.objectContaining({ code: 'invalid-request' }),
          status: 400,
        });
      });
    });
  });
});
