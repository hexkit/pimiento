import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { HttpEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/HttpEnvironmentFromProcessEnvironmentBuilder.js';
import { HttpEnvironmentFixtures } from '../../../application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpProcessEnvironment } from '../../../application/models/HttpProcessEnvironment.js';
import { HttpEnvironmentService } from '../../../application/services/HttpEnvironmentService.js';
import { HttpEnvContainerModule } from './HttpEnvContainerModule.js';

const PROCESS_ENVIRONMENT_FIXTURE: HttpProcessEnvironment = {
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

describe(HttpEnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: Pick<
          ConfigService<HttpProcessEnvironment>,
          'get'
        > = {
          get: (): HttpProcessEnvironment => PROCESS_ENVIRONMENT_FIXTURE,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new HttpEnvContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind HttpEnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: HttpEnvironmentFromProcessEnvironmentBuilder =
          container.get(HttpEnvironmentFromProcessEnvironmentBuilder);

        expect(
          container.get(HttpEnvironmentFromProcessEnvironmentBuilder),
        ).toBe(firstBinding);
      });

      it('should bind HttpEnvironmentService as a singleton', () => {
        const firstBinding: HttpEnvironmentService = container.get(
          HttpEnvironmentService,
        );

        expect(container.get(HttpEnvironmentService)).toBe(firstBinding);
      });

      it('should build the HttpEnvironment from the config', () => {
        expect(container.get(HttpEnvironmentService).get()).toStrictEqual(
          HttpEnvironmentFixtures.any,
        );
      });
    });
  });
});
