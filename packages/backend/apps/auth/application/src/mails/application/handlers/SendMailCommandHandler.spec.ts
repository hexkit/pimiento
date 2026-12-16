import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Mail } from '@pimiento/backend-mail';

import { MailFixtures } from '../fixtures/MailFixtures.js';
import { SendMailCommand } from '../models/SendMailCommand.js';
import { type MailDeliveryOutputPort } from '../ports/MailDeliveryOutputPort.js';
import { SendMailCommandHandler } from './SendMailCommandHandler.js';

describe(SendMailCommandHandler, () => {
  let mailDeliveryOutputPortMock: Mocked<MailDeliveryOutputPort>;
  let sendMailCommandHandler: SendMailCommandHandler;

  beforeAll(() => {
    mailDeliveryOutputPortMock = {
      send: vitest.fn(),
    };

    sendMailCommandHandler = new SendMailCommandHandler(
      mailDeliveryOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, Mail]>([
      ['a text mail', MailFixtures.any],
      ['a mail with an HTML body', MailFixtures.withHtml],
    ])('having a command for %s', (_: string, mailFixture: Mail) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mailDeliveryOutputPortMock.send.mockResolvedValueOnce(undefined);

          result = await sendMailCommandHandler.handle(
            new SendMailCommand(mailFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call mailDeliveryOutputPort.send()', () => {
          expect(
            mailDeliveryOutputPortMock.send,
          ).toHaveBeenCalledExactlyOnceWith(mailFixture);
        });

        it('should send only the keys the mail has', () => {
          expect(
            mailDeliveryOutputPortMock.send.mock.calls[0]?.[0],
          ).toStrictEqual(mailFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a valid command', () => {
      describe('when called, and mailDeliveryOutputPort.send() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('Mail server is unavailable');

          mailDeliveryOutputPortMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await sendMailCommandHandler.handle(MailFixtures.anyCommand);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the port error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
});
