import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Mail } from '../../domain/models/Mail.js';
import { MailFixtures } from '../fixtures/MailFixtures.js';
import { MailInvalidError } from '../models/MailInvalidError.js';
import { SendMailCommand } from '../models/SendMailCommand.js';
import { type MailTransportOutputPort } from '../ports/MailTransportOutputPort.js';
import { SendMailCommandHandler } from './SendMailCommandHandler.js';

describe(SendMailCommandHandler, () => {
  let mailTransportOutputPortMock: Mocked<MailTransportOutputPort>;
  let sendMailCommandHandler: SendMailCommandHandler;

  beforeAll(() => {
    mailTransportOutputPortMock = {
      send: vitest.fn(),
    };

    sendMailCommandHandler = new SendMailCommandHandler(
      mailTransportOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, Mail]>([
      ['an identifier that is not a UUID', MailFixtures.withIdNotUuid],
      ['two recipient addresses', MailFixtures.withToTwoAddresses],
      ['an empty subject', MailFixtures.withEmptySubject],
      ['an empty text body', MailFixtures.withEmptyText],
      ['an empty HTML body', MailFixtures.withEmptyHtml],
    ])('having a command with %s', (_: string, mailFixture: Mail) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          try {
            await sendMailCommandHandler.handle(
              new SendMailCommand(mailFixture),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw MailInvalidError', () => {
          expect(result).toBeInstanceOf(MailInvalidError);
        });

        it('should not call mailTransportOutputPort.send()', () => {
          expect(mailTransportOutputPortMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, Mail]>([
      ['a text mail', MailFixtures.any],
      ['a mail with an HTML body', MailFixtures.withHtml],
      ['a quoted recipient', MailFixtures.withQuotedTo],
    ])('having a command for %s', (_: string, mailFixture: Mail) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mailTransportOutputPortMock.send.mockResolvedValueOnce(undefined);

          result = await sendMailCommandHandler.handle(
            new SendMailCommand(mailFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call mailTransportOutputPort.send()', () => {
          expect(
            mailTransportOutputPortMock.send,
          ).toHaveBeenCalledExactlyOnceWith(mailFixture);
        });

        it('should send only the keys the mail has', () => {
          expect(
            mailTransportOutputPortMock.send.mock.calls[0]?.[0],
          ).toStrictEqual(mailFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a valid command', () => {
      describe('when called, and mailTransportOutputPort.send() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('Mail server is unavailable');

          mailTransportOutputPortMock.send.mockRejectedValueOnce(errorFixture);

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
