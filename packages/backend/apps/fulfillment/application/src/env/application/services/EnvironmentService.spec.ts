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

import { type EnvironmentFromProcessEnvironmentBuilder } from '../builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentService } from './EnvironmentService.js';

describe(EnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<ProcessEnvironment>>;
  let environmentFromProcessEnvironmentBuilderMock: Mocked<EnvironmentFromProcessEnvironmentBuilder>;
  let environmentService: EnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    environmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    environmentService = new EnvironmentService(
      configServiceMock,
      environmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: Environment;
      let processEnvironmentFixture: ProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_FULFULLMENT_DATABASE_URL:
            'postgres://localhost:5432/fulfillment',
          PIMIENTO_FULFULLMENT_GRPC_HOST: '127.0.0.1',
          PIMIENTO_FULFULLMENT_GRPC_PORT: '50051',
        };
        environmentFixture = {
          databaseUrl:
            processEnvironmentFixture.PIMIENTO_FULFULLMENT_DATABASE_URL,
          grpcHost: processEnvironmentFixture.PIMIENTO_FULFULLMENT_GRPC_HOST,
          grpcPort: processEnvironmentFixture.PIMIENTO_FULFULLMENT_GRPC_PORT,
        };

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        environmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = environmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call environmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          environmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return an Environment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
