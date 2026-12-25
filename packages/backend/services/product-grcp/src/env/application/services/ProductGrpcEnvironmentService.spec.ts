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

import { type ProductGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/ProductGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { ProductGrpcEnvironmentFixtures } from '../fixtures/ProductGrpcEnvironmentFixtures.js';
import { type ProductGrpcEnvironment } from '../models/ProductGrpcEnvironment.js';
import { type ProductGrpcProcessEnvironment } from '../models/ProductGrpcProcessEnvironment.js';
import { ProductGrpcEnvironmentService } from './ProductGrpcEnvironmentService.js';

describe(ProductGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<ProductGrpcProcessEnvironment>>;
  let productGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<ProductGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let productGrpcEnvironmentService: ProductGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    productGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    productGrpcEnvironmentService = new ProductGrpcEnvironmentService(
      configServiceMock,
      productGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: ProductGrpcEnvironment;
      let processEnvironmentFixture: ProductGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = ProductGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          ProductGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        productGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = productGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call productGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          productGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a ProductGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
