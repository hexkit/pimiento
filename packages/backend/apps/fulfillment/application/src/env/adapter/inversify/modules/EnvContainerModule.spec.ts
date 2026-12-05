import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { EnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { type ProcessEnvironment } from '../../../application/models/ProcessEnvironment.js';
import { EnvironmentService } from '../../../application/services/EnvironmentService.js';
import { EnvContainerModule } from './EnvContainerModule.js';

describe(EnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;
      let processEnvironmentFixture: ProcessEnvironment;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_FULFULLMENT_DATABASE_URL:
            'postgres://localhost:5432/fulfillment',
        };

        const configService: ConfigService<ProcessEnvironment> = {
          get: () => processEnvironmentFixture,
        };

        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue(configService);
        container.load(new EnvContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind EnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        const firstBinding: EnvironmentFromProcessEnvironmentBuilder =
          container.get(EnvironmentFromProcessEnvironmentBuilder);
        const secondBinding: EnvironmentFromProcessEnvironmentBuilder =
          container.get(EnvironmentFromProcessEnvironmentBuilder);

        expect(firstBinding).toBeInstanceOf(
          EnvironmentFromProcessEnvironmentBuilder,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind EnvironmentService as a singleton', () => {
        const firstBinding: EnvironmentService =
          container.get(EnvironmentService);
        const secondBinding: EnvironmentService =
          container.get(EnvironmentService);

        expect(firstBinding).toBeInstanceOf(EnvironmentService);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should resolve Environment.databaseUrl from ConfigService', () => {
        expect(container.get(EnvironmentService).get()).toStrictEqual({
          databaseUrl:
            processEnvironmentFixture.PIMIENTO_FULFULLMENT_DATABASE_URL,
        });
      });
    });
  });
});
