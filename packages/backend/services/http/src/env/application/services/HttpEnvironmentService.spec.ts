import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ConfigService } from '@inversifyjs/config';

import { type HttpEnvironmentFromProcessEnvironmentBuilder } from '../builders/HttpEnvironmentFromProcessEnvironmentBuilder.js';
import { HttpEnvironmentFixtures } from '../fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { type HttpProcessEnvironment } from '../models/HttpProcessEnvironment.js';
import { HttpEnvironmentService } from './HttpEnvironmentService.js';

describe(HttpEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<HttpProcessEnvironment>>;
  let httpEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<HttpEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let httpEnvironmentService: HttpEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    httpEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    httpEnvironmentService = new HttpEnvironmentService(
      configServiceMock,
      httpEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let httpEnvironmentFixture: HttpEnvironment;
      let processEnvironmentFixture: HttpProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        httpEnvironmentFixture = HttpEnvironmentFixtures.any;
        processEnvironmentFixture = {
          PIMIENTO_HTTP_ALLOWED_ORIGINS: '',
          PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_HTTP_CART_GRPC_ADDRESS: '127.0.0.1:50057',
          PIMIENTO_HTTP_FORWARDING_SECRETS: '',
          PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: '127.0.0.1:50051',
          PIMIENTO_HTTP_HOST: '127.0.0.1',
          PIMIENTO_HTTP_PORT: '20021',
          PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
          PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
          PIMIENTO_HTTP_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
          PIMIENTO_HTTP_TAX_GRPC_ADDRESS: '127.0.0.1:50056',
          PIMIENTO_HTTP_TRUST_PROXY_HOPS: '0',
        };

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        httpEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          httpEnvironmentFixture,
        );

        result = httpEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call httpEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          httpEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return an HttpEnvironment', () => {
        expect(result).toBe(httpEnvironmentFixture);
      });
    });
  });
});
