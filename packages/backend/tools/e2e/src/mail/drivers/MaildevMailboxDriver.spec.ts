import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Mail } from '../models/Mail.js';
import { type MaildevMailboxDriverOptions } from '../models/MaildevMailboxDriverOptions.js';
import { type MailQuery } from '../models/MailQuery.js';
import { MaildevMailboxDriver } from './MaildevMailboxDriver.js';

function buildMaildevMailsResponse(): Response {
  return Response.json([
    {
      id: 'va5g3pur',
      subject: 'Reset your password',
      text: 'mail text',
      to: [{ address: 'alice@e2e.pimiento.test', name: '' }],
    },
  ]);
}

describe(MaildevMailboxDriver, () => {
  let optionsFixture: MaildevMailboxDriverOptions;
  let fetchMock: Mock<typeof fetch>;
  let maildevMailboxDriver: MaildevMailboxDriver;

  beforeAll(() => {
    optionsFixture = {
      maildevUrl: 'http://127.0.0.1:1080',
      pollIntervalMs: 1,
      waitTimeoutMs: 20,
    };
    fetchMock = vitest.fn();

    vitest.stubGlobal('fetch', fetchMock);

    maildevMailboxDriver = new MaildevMailboxDriver(optionsFixture);
  });

  afterAll(() => {
    vitest.unstubAllGlobals();
  });

  describe('.deleteMailsTo', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock
          .mockResolvedValueOnce(buildMaildevMailsResponse())
          .mockResolvedValueOnce(Response.json(true));

        result = await maildevMailboxDriver.deleteMailsTo(
          'alice@e2e.pimiento.test',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fetch()', () => {
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock).toHaveBeenNthCalledWith(
          1,
          new URL(
            'http://127.0.0.1:1080/api/email?to.address=alice%40e2e.pimiento.test',
          ),
        );
        expect(fetchMock).toHaveBeenNthCalledWith(
          2,
          new URL('http://127.0.0.1:1080/api/email/va5g3pur'),
          { method: 'DELETE' },
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and MailDev refuses to delete', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock
          .mockResolvedValueOnce(buildMaildevMailsResponse())
          .mockResolvedValueOnce(new Response('', { status: 500 }));

        try {
          await maildevMailboxDriver.deleteMailsTo('alice@e2e.pimiento.test');
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an Error', () => {
        const expected: Partial<Error> = {
          message: 'MailDev answered 500 deleting mail va5g3pur',
        };

        expect(result).toBeInstanceOf(Error);
        expect(result).toStrictEqual(expect.objectContaining(expected));
      });
    });
  });

  describe('.findMails', () => {
    describe('having a query with a subject', () => {
      let queryFixture: MailQuery;

      beforeAll(() => {
        queryFixture = {
          recipient: 'alice@e2e.pimiento.test',
          subject: 'Reset your password',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(buildMaildevMailsResponse());

          result = await maildevMailboxDriver.findMails(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch()', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
          expect(fetchMock).toHaveBeenCalledWith(
            new URL(
              'http://127.0.0.1:1080/api/email?to.address=alice%40e2e.pimiento.test&subject=Reset+your+password',
            ),
          );
        });

        it('should return mails', () => {
          const expected: Mail[] = [
            {
              id: 'va5g3pur',
              recipients: ['alice@e2e.pimiento.test'],
              subject: 'Reset your password',
              text: 'mail text',
            },
          ];

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and MailDev answers a failure', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }));

          try {
            await maildevMailboxDriver.findMails(queryFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an Error', () => {
          const expected: Partial<Error> = {
            message: 'MailDev answered 500 listing mails',
          };

          expect(result).toBeInstanceOf(Error);
          expect(result).toStrictEqual(expect.objectContaining(expected));
        });
      });
    });
  });

  describe('.isReachable', () => {
    describe('when called, and fetch() resolves an ok response', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockResolvedValueOnce(Response.json(true));

        result = await maildevMailboxDriver.isReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fetch()', () => {
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(
          new URL('http://127.0.0.1:1080/api/healthz'),
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called, and fetch() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));

        result = await maildevMailboxDriver.isReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });

  describe('.waitForMail', () => {
    describe('having a query', () => {
      let queryFixture: MailQuery;

      beforeAll(() => {
        queryFixture = {
          recipient: 'alice@e2e.pimiento.test',
          subject: 'Reset your password',
        };
      });

      describe('when called, and the mail arrives after a poll', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock
            .mockResolvedValueOnce(Response.json([]))
            .mockResolvedValueOnce(buildMaildevMailsResponse());

          result = await maildevMailboxDriver.waitForMail(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() until the mail arrives', () => {
          expect(fetchMock).toHaveBeenCalledTimes(2);
        });

        it('should return the mail', () => {
          const expected: Mail = {
            id: 'va5g3pur',
            recipients: ['alice@e2e.pimiento.test'],
            subject: 'Reset your password',
            text: 'mail text',
          };

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and the mail never arrives', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockImplementation(async (): Promise<Response> =>
            Response.json([]),
          );

          try {
            await maildevMailboxDriver.waitForMail(queryFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          fetchMock.mockReset();
        });

        it('should throw an Error', () => {
          const expected: Partial<Error> = {
            message:
              'No mail to alice@e2e.pimiento.test with subject "Reset your password" arrived within 20 ms',
          };

          expect(result).toBeInstanceOf(Error);
          expect(result).toStrictEqual(expect.objectContaining(expected));
        });
      });
    });
  });
});
