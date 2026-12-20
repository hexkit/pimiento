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

import { type StoreGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/StoreGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { StoreGrpcEnvironmentFixtures } from '../fixtures/StoreGrpcEnvironmentFixtures.js';
import { type StoreGrpcEnvironment } from '../models/StoreGrpcEnvironment.js';
import { type StoreGrpcProcessEnvironment } from '../models/StoreGrpcProcessEnvironment.js';
import { StoreGrpcEnvironmentService } from './StoreGrpcEnvironmentService.js';

describe(StoreGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<StoreGrpcProcessEnvironment>>;
  let storeGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<StoreGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let storeGrpcEnvironmentService: StoreGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    storeGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    storeGrpcEnvironmentService = new StoreGrpcEnvironmentService(
      configServiceMock,
      storeGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: StoreGrpcEnvironment;
      let processEnvironmentFixture: StoreGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = StoreGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          StoreGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        storeGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = storeGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call storeGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          storeGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a StoreGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
