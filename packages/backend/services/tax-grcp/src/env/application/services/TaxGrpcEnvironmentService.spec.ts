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

import { type TaxGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/TaxGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { TaxGrpcEnvironmentFixtures } from '../fixtures/TaxGrpcEnvironmentFixtures.js';
import { type TaxGrpcEnvironment } from '../models/TaxGrpcEnvironment.js';
import { type TaxGrpcProcessEnvironment } from '../models/TaxGrpcProcessEnvironment.js';
import { TaxGrpcEnvironmentService } from './TaxGrpcEnvironmentService.js';

describe(TaxGrpcEnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<TaxGrpcProcessEnvironment>>;
  let taxGrpcEnvironmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<TaxGrpcEnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let taxGrpcEnvironmentService: TaxGrpcEnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    taxGrpcEnvironmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    taxGrpcEnvironmentService = new TaxGrpcEnvironmentService(
      configServiceMock,
      taxGrpcEnvironmentFromProcessEnvironmentBuilderMock,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: TaxGrpcEnvironment;
      let processEnvironmentFixture: TaxGrpcProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        environmentFixture = TaxGrpcEnvironmentFixtures.any;
        processEnvironmentFixture =
          TaxGrpcEnvironmentFixtures.anyProcessEnvironment;

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        taxGrpcEnvironmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = taxGrpcEnvironmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call taxGrpcEnvironmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          taxGrpcEnvironmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return a TaxGrpcEnvironment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
