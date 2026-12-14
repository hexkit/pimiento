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

import {
  type NodemailerError,
  type SendMailOptions,
  type Transporter,
} from 'nodemailer';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { type EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { MailFixtures } from '../../../application/fixtures/MailFixtures.js';
import { MailRejectedError } from '../../../application/models/MailRejectedError.js';
import { MailServerUnavailableError } from '../../../application/models/MailServerUnavailableError.js';
import { type Mail } from '../../../domain/models/Mail.js';
import { MailTransportNodemailerAdapter } from './MailTransportNodemailerAdapter.js';

interface TransporterFake {
  sendMail: Mock<(options: SendMailOptions) => Promise<unknown>>;
}

function buildNodemailerError(
  properties: Pick<
    NodemailerError,
    'code' | 'command' | 'permanent' | 'responseCode'
  >,
): NodemailerError {
  return Object.assign(new Error('Mail delivery failed'), properties);
}

describe(MailTransportNodemailerAdapter, () => {
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;
  let mailTransportNodemailerAdapter: MailTransportNodemailerAdapter;
  let transporterMock: TransporterFake;

  beforeAll(() => {
    environmentServiceMock = {
      get: vitest.fn(),
    };
    transporterMock = {
      sendMail: vitest.fn(),
    };

    mailTransportNodemailerAdapter = new MailTransportNodemailerAdapter(
      transporterMock as unknown as Transporter,
      environmentServiceMock as unknown as EnvironmentService,
    );
  });

  describe('.send', () => {
    describe.each<[string, Mail, Environment, string]>([
      [
        'a text mail',
        MailFixtures.any,
        EnvironmentFixtures.any,
        '<6a920dea-cce7-4360-ab93-1dfe2b7477a2@pimiento.test>',
      ],
      [
        'a mail with an HTML body',
        MailFixtures.withHtml,
        EnvironmentFixtures.any,
        '<6a920dea-cce7-4360-ab93-1dfe2b7477a2@pimiento.test>',
      ],
      [
        'a quoted recipient',
        MailFixtures.withQuotedTo,
        EnvironmentFixtures.any,
        '<6a920dea-cce7-4360-ab93-1dfe2b7477a2@pimiento.test>',
      ],
      [
        'an internationalized sender domain',
        MailFixtures.any,
        EnvironmentFixtures.withInternationalizedFromAddress,
        '<6a920dea-cce7-4360-ab93-1dfe2b7477a2@xn--jgeva-dua.ee>',
      ],
    ])(
      'having %s',
      (
        _: string,
        mailFixture: Mail,
        environmentFixture: Environment,
        expectedMessageId: string,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            environmentServiceMock.get.mockReturnValueOnce(environmentFixture);
            transporterMock.sendMail.mockResolvedValueOnce(undefined);

            result = await mailTransportNodemailerAdapter.send(mailFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call transporter.sendMail()', () => {
            expect(transporterMock.sendMail).toHaveBeenCalledExactlyOnceWith({
              from: {
                address: environmentFixture.fromAddress,
                name: environmentFixture.fromName,
              },
              html: mailFixture.html,
              messageId: expectedMessageId,
              subject: mailFixture.subject,
              text: mailFixture.text,
              to: {
                address: mailFixture.to,
                name: '',
              },
            });
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      },
    );

    describe('having a recipient the system cannot carry', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          try {
            await mailTransportNodemailerAdapter.send(
              MailFixtures.withToNotCarriable,
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw MailRejectedError', () => {
          expect(result).toBeInstanceOf(MailRejectedError);
        });

        it('should not call transporter.sendMail()', () => {
          expect(transporterMock.sendMail).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, unknown, typeof MailRejectedError]>([
      [
        'a permanent envelope refusal',
        buildNodemailerError({
          code: 'EENVELOPE',
          command: 'RCPT TO',
          permanent: true,
          responseCode: 550,
        }),
        MailRejectedError,
      ],
      [
        'a permanent message refusal',
        buildNodemailerError({
          code: 'EMESSAGE',
          command: 'DATA',
          permanent: true,
          responseCode: 552,
        }),
        MailRejectedError,
      ],
      [
        'a permanent sender refusal',
        buildNodemailerError({
          code: 'EENVELOPE',
          command: 'MAIL FROM',
          permanent: true,
          responseCode: 553,
        }),
        MailServerUnavailableError,
      ],
      [
        'a temporary envelope refusal',
        buildNodemailerError({
          code: 'EENVELOPE',
          command: 'RCPT TO',
          permanent: false,
          responseCode: 451,
        }),
        MailServerUnavailableError,
      ],
      [
        'a bad sequence of commands',
        buildNodemailerError({
          code: 'EENVELOPE',
          command: 'RCPT TO',
          permanent: false,
          responseCode: 503,
        }),
        MailServerUnavailableError,
      ],
      [
        'a refused authentication',
        buildNodemailerError({
          code: 'EAUTH',
          command: 'AUTH PLAIN',
          permanent: true,
          responseCode: 535,
        }),
        MailServerUnavailableError,
      ],
      [
        'a refused connection',
        buildNodemailerError({
          code: 'ECONNECTION',
          command: undefined,
          permanent: undefined,
          responseCode: undefined,
        }),
        MailServerUnavailableError,
      ],
      [
        'a timeout',
        buildNodemailerError({
          code: 'ETIMEDOUT',
          command: undefined,
          permanent: undefined,
          responseCode: undefined,
        }),
        MailServerUnavailableError,
      ],
      [
        'an error with no code',
        new Error('Unexpected failure'),
        MailServerUnavailableError,
      ],
      ['a value that is not an error', 'failure', MailServerUnavailableError],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: unknown,
        expectedErrorType: typeof MailRejectedError,
      ) => {
        describe('when called, and transporter.sendMail() rejects', () => {
          let result: unknown;

          beforeAll(async () => {
            environmentServiceMock.get.mockReturnValueOnce(
              EnvironmentFixtures.any,
            );
            transporterMock.sendMail.mockRejectedValueOnce(errorFixture);

            try {
              await mailTransportNodemailerAdapter.send(MailFixtures.any);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it(`should throw ${expectedErrorType.name}`, () => {
            expect(result).toBeInstanceOf(expectedErrorType);
          });

          it('should keep the original error as its cause', () => {
            expect((result as Error).cause).toBe(errorFixture);
          });
        });
      },
    );
  });
});
