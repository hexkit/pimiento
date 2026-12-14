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
import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentService } from './EnvironmentService.js';

describe(EnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<ProcessEnvironment>>;
  let environmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<EnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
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
      environmentFromProcessEnvironmentBuilderMock as unknown as EnvironmentFromProcessEnvironmentBuilder,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: Environment;
      let processEnvironmentFixture: ProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = EnvironmentFixtures.any;
        processEnvironmentFixture = {
          PIMIENTO_MAIL_FROM_ADDRESS: environmentFixture.fromAddress,
          PIMIENTO_MAIL_FROM_NAME: environmentFixture.fromName,
          PIMIENTO_MAIL_SMTP_URL: environmentFixture.smtpUrl,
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
