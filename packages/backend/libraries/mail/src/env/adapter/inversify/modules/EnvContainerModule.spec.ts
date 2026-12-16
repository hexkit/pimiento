import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { Container } from 'inversify';

import { EnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { EnvironmentFixtures } from '../../../application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../application/models/Environment.js';
import { type ProcessEnvironment } from '../../../application/models/ProcessEnvironment.js';
import { EnvironmentService } from '../../../application/services/EnvironmentService.js';
import { EnvContainerModule } from './EnvContainerModule.js';

const ENVIRONMENT_FIXTURE: Environment = EnvironmentFixtures.any;

const PROCESS_ENVIRONMENT_FIXTURE: ProcessEnvironment = {
  PIMIENTO_MAIL_FROM_ADDRESS: ENVIRONMENT_FIXTURE.fromAddress,
  PIMIENTO_MAIL_FROM_NAME: ENVIRONMENT_FIXTURE.fromName,
  PIMIENTO_MAIL_SMTP_URL: ENVIRONMENT_FIXTURE.smtpUrl,
};

describe(EnvContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const configServiceStub: Pick<
          ConfigService<ProcessEnvironment>,
          'get'
        > = {
          get: (): ProcessEnvironment => PROCESS_ENVIRONMENT_FIXTURE,
        };

        container = new Container();

        container
          .bind(configServiceIdentifier)
          .toConstantValue(configServiceStub);
        container.load(new EnvContainerModule());
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should bind EnvironmentService', () => {
        expect(container.get(EnvironmentService)).toBeInstanceOf(
          EnvironmentService,
        );
      });

      it('should bind EnvironmentService as a singleton', () => {
        expect(container.get(EnvironmentService)).toBe(
          container.get(EnvironmentService),
        );
      });

      it('should bind EnvironmentFromProcessEnvironmentBuilder', () => {
        expect(
          container.get(EnvironmentFromProcessEnvironmentBuilder),
        ).toBeInstanceOf(EnvironmentFromProcessEnvironmentBuilder);
      });

      it('should bind EnvironmentFromProcessEnvironmentBuilder as a singleton', () => {
        expect(container.get(EnvironmentFromProcessEnvironmentBuilder)).toBe(
          container.get(EnvironmentFromProcessEnvironmentBuilder),
        );
      });

      it('should build the environment from the process environment', () => {
        expect(container.get(EnvironmentService).get()).toStrictEqual(
          ENVIRONMENT_FIXTURE,
        );
      });
    });
  });
});
