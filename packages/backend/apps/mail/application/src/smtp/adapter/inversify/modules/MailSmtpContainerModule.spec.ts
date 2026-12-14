import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

import 'reflect-metadata';

import { Container } from 'inversify';
import { type Transporter } from 'nodemailer';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { mailSmtpTransporterIdentifier } from '../models/mailSmtpTransporterIdentifier.js';
import { MailSmtpContainerModule } from './MailSmtpContainerModule.js';

interface TransporterFake {
  close: Mock<() => void>;
}

const { createTransportMock } = vitest.hoisted(() => ({
  createTransportMock: vitest.fn(),
}));

vitest.mock(import('nodemailer'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    createTransport:
      createTransportMock as unknown as (typeof actual)['createTransport'],
  };
});

const ENVIRONMENT_FIXTURE: Environment = EnvironmentFixtures.any;

function buildContainer(
  environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>,
): Container {
  const container: Container = new Container();

  container
    .bind(EnvironmentService)
    .toConstantValue(environmentServiceMock as unknown as EnvironmentService);
  container.load(new MailSmtpContainerModule());

  return container;
}

describe(MailSmtpContainerModule, () => {
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;

  beforeAll(() => {
    environmentServiceMock = {
      get: vitest.fn(),
    };
  });

  describe('constructor', () => {
    describe('when called, and the transporter is resolved twice', () => {
      let transporterFake: TransporterFake;
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        transporterFake = {
          close: vitest.fn<() => void>(),
        };

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createTransportMock.mockReturnValueOnce(transporterFake);

        const container: Container = buildContainer(environmentServiceMock);

        firstResult = container.get(mailSmtpTransporterIdentifier);
        secondResult = container.get(mailSmtpTransporterIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call environmentService.get()', () => {
        expect(environmentServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call createTransport()', () => {
        expect(createTransportMock).toHaveBeenCalledExactlyOnceWith({
          connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 10000,
          url: ENVIRONMENT_FIXTURE.smtpUrl,
        });
      });

      it('should return the transporter', () => {
        expect(firstResult).toBe(transporterFake);
      });

      it('should return the same transporter on a second resolution', () => {
        expect(secondResult).toBe(firstResult);
      });
    });

    describe('when called, and the transporter is unbound', () => {
      let transporterFake: TransporterFake;

      beforeAll(() => {
        transporterFake = {
          close: vitest.fn<() => void>(),
        };

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createTransportMock.mockReturnValueOnce(transporterFake);

        const container: Container = buildContainer(environmentServiceMock);

        container.get<Transporter>(mailSmtpTransporterIdentifier);
        container.unbind(mailSmtpTransporterIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call transporter.close()', () => {
        expect(transporterFake.close).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
