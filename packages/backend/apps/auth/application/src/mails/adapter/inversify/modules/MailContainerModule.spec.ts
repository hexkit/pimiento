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
import {
  type Environment,
  EnvironmentService,
  MailSender,
} from '@pimiento/backend-mail';
import { Container } from 'inversify';

import { MailFixtures } from '../../../application/fixtures/MailFixtures.js';
import { SendMailCommandHandler } from '../../../application/handlers/SendMailCommandHandler.js';
import { mailDeliveryOutputPortIdentifier } from '../../../application/ports/MailDeliveryOutputPort.js';
import { MailContainerModule } from './MailContainerModule.js';

const mailSmtpTransporterIdentifier: symbol = Symbol.for(
  'mail.SmtpTransporter',
);

const MAIL_ENVIRONMENT: Environment = {
  fromAddress: 'no-reply@pimiento.test',
  fromName: 'Pimiento',
  smtpUrl: 'smtp://127.0.0.1:1025',
};

interface TransporterFake {
  sendMail: Mock<(options: unknown) => Promise<unknown>>;
}

function buildContainer(transporterFake: TransporterFake): Container {
  const container: Container = new Container();
  const environmentServiceStub: Pick<EnvironmentService, 'get'> = {
    get: () => MAIL_ENVIRONMENT,
  };

  container
    .bind(EnvironmentService)
    .toConstantValue(environmentServiceStub as EnvironmentService);
  container
    .bind(mailSmtpTransporterIdentifier)
    .toConstantValue(transporterFake);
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

      it('should bind mailDeliveryOutputPortIdentifier to MailSender as a singleton', () => {
        expect(container.get(mailDeliveryOutputPortIdentifier)).toBeInstanceOf(
          MailSender,
        );
        expect(container.get(mailDeliveryOutputPortIdentifier)).toBe(
          container.get(mailDeliveryOutputPortIdentifier),
        );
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

      it('should hand the mail to the transporter', () => {
        expect(transporterFake.sendMail).toHaveBeenCalledExactlyOnceWith({
          from: {
            address: MAIL_ENVIRONMENT.fromAddress,
            name: MAIL_ENVIRONMENT.fromName,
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
