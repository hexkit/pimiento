import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import {
  TaxClassServiceClient,
  TaxRequirementServiceClient,
  TaxRuleServiceClient,
  TaxServiceClient,
  TaxZoneServiceClient,
} from '@pimiento/backend-tax-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { TaxClassHttpController } from '../../http/controllers/TaxClassHttpController.js';
import { TaxHttpController } from '../../http/controllers/TaxHttpController.js';
import { TaxRequirementHttpController } from '../../http/controllers/TaxRequirementHttpController.js';
import { TaxRuleHttpController } from '../../http/controllers/TaxRuleHttpController.js';
import { TaxZoneHttpController } from '../../http/controllers/TaxZoneHttpController.js';
import { TaxHttpContainerModule } from './TaxHttpContainerModule.js';

const {
  createInsecureMock,
  insecureCredentialsFixture,
  taxClassServiceClientMock,
  taxRequirementServiceClientMock,
  taxRuleServiceClientMock,
  taxServiceClientMock,
  taxZoneServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    insecureCredentialsFixture: insecureCredentials,
    taxClassServiceClientMock: vitest.fn(
      function TaxClassServiceClient(): void {},
    ),
    taxRequirementServiceClientMock: vitest.fn(
      function TaxRequirementServiceClient(): void {},
    ),
    taxRuleServiceClientMock: vitest.fn(
      function TaxRuleServiceClient(): void {},
    ),
    taxServiceClientMock: vitest.fn(function TaxServiceClient(): void {}),
    taxZoneServiceClientMock: vitest.fn(
      function TaxZoneServiceClient(): void {},
    ),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(import('@pimiento/backend-tax-grpc'), async (importOriginal) => ({
  ...(await importOriginal()),
  TaxClassServiceClient:
    taxClassServiceClientMock as unknown as typeof TaxClassServiceClient,
  TaxRequirementServiceClient:
    taxRequirementServiceClientMock as unknown as typeof TaxRequirementServiceClient,
  TaxRuleServiceClient:
    taxRuleServiceClientMock as unknown as typeof TaxRuleServiceClient,
  TaxServiceClient: taxServiceClientMock as unknown as typeof TaxServiceClient,
  TaxZoneServiceClient:
    taxZoneServiceClientMock as unknown as typeof TaxZoneServiceClient,
}));

describe(TaxHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container.load(new TaxHttpContainerModule());

        container.get(TaxClassServiceClient);
        container.get(TaxRequirementServiceClient);
        container.get(TaxRuleServiceClient);
        container.get(TaxServiceClient);
        container.get(TaxZoneServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it.each<[string, Mock]>([
        ['TaxClassServiceClient', taxClassServiceClientMock],
        ['TaxRequirementServiceClient', taxRequirementServiceClientMock],
        ['TaxRuleServiceClient', taxRuleServiceClientMock],
        ['TaxServiceClient', taxServiceClientMock],
        ['TaxZoneServiceClient', taxZoneServiceClientMock],
      ])(
        'should build one %s for the tax gRPC address with insecure credentials',
        (_: string, serviceClientMock: Mock) => {
          expect(serviceClientMock).toHaveBeenCalledExactlyOnceWith(
            HttpEnvironmentFixtures.any.taxGrpcAddress,
            insecureCredentialsFixture,
          );
        },
      );

      it.each<[string, Newable<object>]>([
        ['TaxClassHttpController', TaxClassHttpController],
        ['TaxClassServiceClient', TaxClassServiceClient],
        ['TaxRequirementHttpController', TaxRequirementHttpController],
        ['TaxRequirementServiceClient', TaxRequirementServiceClient],
        ['TaxRuleHttpController', TaxRuleHttpController],
        ['TaxRuleServiceClient', TaxRuleServiceClient],
        ['TaxHttpController', TaxHttpController],
        ['TaxServiceClient', TaxServiceClient],
        ['TaxZoneHttpController', TaxZoneHttpController],
        ['TaxZoneServiceClient', TaxZoneServiceClient],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          expect(container.get(serviceIdentifier)).toBe(
            container.get(serviceIdentifier),
          );
        },
      );
    });
  });
});
