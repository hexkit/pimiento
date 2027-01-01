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

import { type CartGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/CartGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { CartGrpcEnvironmentFixtures } from '../fixtures/CartGrpcEnvironmentFixtures.js';
import { type CartGrpcEnvironment } from '../models/CartGrpcEnvironment.js';
import { type CartGrpcProcessEnvironment } from '../models/CartGrpcProcessEnvironment.js';
import { CartGrpcEnvironmentService } from './CartGrpcEnvironmentService.js';

describe(CartGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<CartGrpcProcessEnvironment>>;
  let cartGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<CartGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let cartGrpcEnvironmentService: CartGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    cartGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    cartGrpcEnvironmentService = new CartGrpcEnvironmentService(
      configServiceMock,
      cartGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: CartGrpcEnvironment;
      let processEnvironmentFixture: CartGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = CartGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          CartGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        cartGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = cartGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call cartGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          cartGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a CartGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
