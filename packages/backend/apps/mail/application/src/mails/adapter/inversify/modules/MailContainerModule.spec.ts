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

import { CqrsProvider } from '@inversifyjs/framework-cqrs';
import { Container } from 'inversify';
import { type SendMailOptions, type Transporter } from 'nodemailer';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { mailSmtpTransporterIdentifier } from '../../../../smtp/adapter/inversify/models/mailSmtpTransporterIdentifier.js';
import { MailFixtures } from '../../../application/fixtures/MailFixtures.js';
import { SendMailCommandHandler } from '../../../application/handlers/SendMailCommandHandler.js';
import { mailTransportOutputPortIdentifier } from '../../../application/ports/MailTransportOutputPort.js';
import { MailService } from '../../../domain/services/MailService.js';
import { MailTransportNodemailerAdapter } from '../../nodemailer/adapters/MailTransportNodemailerAdapter.js';
import { MailContainerModule } from './MailContainerModule.js';

interface TransporterFake {
  sendMail: Mock<(options: SendMailOptions) => Promise<unknown>>;
}

function buildContainer(transporterFake: TransporterFake): Container {
  const container: Container = new Container();
  const environmentServiceStub: Pick<EnvironmentService, 'get'> = {
    get: () => EnvironmentFixtures.any,
  };

  container
    .bind(EnvironmentService)
    .toConstantValue(environmentServiceStub as EnvironmentService);
  container
    .bind(mailSmtpTransporterIdentifier)
    .toConstantValue(transporterFake as unknown as Transporter);
  container.load(new MailContainerModule());

  return container;
}

describe(MailContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = buildContainer({
          sendMail: vitest.fn(),
        });
      });

      it('should bind SendMailCommandHandler as a singleton', () => {
        expect(container.get(SendMailCommandHandler)).toBeInstanceOf(
          SendMailCommandHandler,
        );
        expect(container.get(SendMailCommandHandler)).toBe(
          container.get(SendMailCommandHandler),
        );
      });

      it('should bind mailTransportOutputPortIdentifier as a singleton', () => {
        expect(container.get(mailTransportOutputPortIdentifier)).toBeInstanceOf(
          MailTransportNodemailerAdapter,
        );
        expect(container.get(mailTransportOutputPortIdentifier)).toBe(
          container.get(mailTransportOutputPortIdentifier),
        );
      });

      it('should not bind MailService', () => {
        expect(container.isBound(MailService)).toBe(false);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a SendMailCommand is sent', () => {
      let transporterFake: TransporterFake;

      beforeAll(async () => {
        transporterFake = {
          sendMail: vitest.fn(async () => ({})),
        };

        const container: Container = buildContainer(transporterFake);

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(MailFixtures.withHtmlCommand);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should hand the mail to the transporter through the sync transport', () => {
        expect(transporterFake.sendMail).toHaveBeenCalledExactlyOnceWith({
          from: {
            address: EnvironmentFixtures.any.fromAddress,
            name: EnvironmentFixtures.any.fromName,
          },
          html: MailFixtures.withHtml.html,
          messageId: `<${MailFixtures.withHtml.id}@pimiento.test>`,
          subject: MailFixtures.withHtml.subject,
          text: MailFixtures.withHtml.text,
          to: {
            address: MailFixtures.withHtml.to,
            name: '',
          },
        });
      });
    });
  });
});
