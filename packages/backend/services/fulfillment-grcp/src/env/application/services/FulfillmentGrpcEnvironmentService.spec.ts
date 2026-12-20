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

import { type FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { FulfillmentGrpcEnvironmentFixtures } from '../fixtures/FulfillmentGrpcEnvironmentFixtures.js';
import { type FulfillmentGrpcEnvironment } from '../models/FulfillmentGrpcEnvironment.js';
import { type FulfillmentGrpcProcessEnvironment } from '../models/FulfillmentGrpcProcessEnvironment.js';
import { FulfillmentGrpcEnvironmentService } from './FulfillmentGrpcEnvironmentService.js';

describe(FulfillmentGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<
    ConfigService<FulfillmentGrpcProcessEnvironment>
  >;
  let fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let fulfillmentGrpcEnvironmentService: FulfillmentGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    fulfillmentGrpcEnvironmentService = new FulfillmentGrpcEnvironmentService(
      configServiceMock,
      fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: FulfillmentGrpcEnvironment;
      let processEnvironmentFixture: FulfillmentGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = FulfillmentGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          FulfillmentGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = fulfillmentGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a FulfillmentGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
