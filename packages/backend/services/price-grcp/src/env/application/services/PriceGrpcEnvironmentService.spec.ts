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

import { type PriceGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/PriceGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { PriceGrpcEnvironmentFixtures } from '../fixtures/PriceGrpcEnvironmentFixtures.js';
import { type PriceGrpcEnvironment } from '../models/PriceGrpcEnvironment.js';
import { type PriceGrpcProcessEnvironment } from '../models/PriceGrpcProcessEnvironment.js';
import { PriceGrpcEnvironmentService } from './PriceGrpcEnvironmentService.js';

describe(PriceGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<PriceGrpcProcessEnvironment>>;
  let priceGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<PriceGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let priceGrpcEnvironmentService: PriceGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    priceGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    priceGrpcEnvironmentService = new PriceGrpcEnvironmentService(
      configServiceMock,
      priceGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: PriceGrpcEnvironment;
      let processEnvironmentFixture: PriceGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = PriceGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          PriceGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        priceGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = priceGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call priceGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          priceGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a PriceGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
