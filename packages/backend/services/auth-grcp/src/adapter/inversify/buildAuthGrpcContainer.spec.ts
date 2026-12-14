import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { EnvironmentService } from '@pimiento/backend-auth-application';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { SendMailCommand } from '@pimiento/backend-mail-application';
import { type Container } from 'inversify';

import { UserGrpcService } from '../../users/adapter/grpc/services/UserGrpcService.js';
import { buildAuthGrpcContainer } from './buildAuthGrpcContainer.js';

const mailSmtpTransporterIdentifier: symbol = Symbol.for(
  'mail.SmtpTransporter',
);

describe(buildAuthGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;

    let sendMailMock: ReturnType<typeof vitest.fn>;

    beforeAll(async () => {
      vitest.stubEnv('PIMIENTO_AUTH_GRPC_PORT', '50999');
      vitest.stubEnv('PIMIENTO_MAIL_FROM_ADDRESS', 'no-reply@pimiento.test');
      vitest.stubEnv('PIMIENTO_MAIL_FROM_NAME', 'Pimiento');
      vitest.stubEnv('PIMIENTO_MAIL_SMTP_URL', 'smtp://127.0.0.1:1025');

      sendMailMock = vitest.fn(async () => ({
        accepted: ['jsmith@example.com'],
        rejected: [],
      }));

      container = await buildAuthGrpcContainer();

      container.unbind(mailSmtpTransporterIdentifier);
      container.bind(mailSmtpTransporterIdentifier).toConstantValue({
        close: vitest.fn(),
        sendMail: sendMailMock,
      });
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind UserGrpcService as a singleton', () => {
      const firstBinding: UserGrpcService = container.get(UserGrpcService);
      const secondBinding: UserGrpcService = container.get(UserGrpcService);

      expect(firstBinding).toBeInstanceOf(UserGrpcService);
      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);
      const secondBinding: CommandBus = container.get(commandBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);
      const secondBinding: EventBus = container.get(eventBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);
      const secondBinding: QueryBus = container.get(queryBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should let a process variable override the .env value', () => {
      expect(container.get(EnvironmentService).get().grpcPort).toBe('50999');
    });

    describe('when a SendMailCommand is sent on the process command bus', () => {
      beforeAll(async () => {
        await container.get<CommandBus>(commandBusIdentifier).send(
          new SendMailCommand({
            id: '40000000-0000-4000-8000-000000000001',
            subject: 'Verify your email address',
            text: 'Open the link below to verify your email address.',
            to: 'jsmith@example.com',
          }),
        );
      });

      it('should send one mail through the mail transporter', () => {
        expect(sendMailMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
