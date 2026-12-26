import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { MaildevMailboxDriver } from './MaildevMailboxDriver.js';

const RECIPIENT_FIXTURE: string = 'admin.ada@seed.pimiento.test';
const MAILS_URL_FIXTURE: URL = new URL(
  'http://127.0.0.1:1080/api/email?to.address=admin.ada%40seed.pimiento.test',
);

function buildMailsResponse(): Response {
  return Response.json([{ id: 'va5g3pur', text: 'mail text' }]);
}

describe(MaildevMailboxDriver, () => {
  let fetchMock: Mock<typeof fetch>;
  let maildevMailboxDriver: MaildevMailboxDriver;

  beforeAll(() => {
    fetchMock = vitest.fn();

    vitest.stubGlobal('fetch', fetchMock);

    maildevMailboxDriver = new MaildevMailboxDriver({
      maildevUrl: 'http://127.0.0.1:1080',
      pollIntervalMs: 1,
      waitTimeoutMs: 20,
    });
  });

  afterAll(() => {
    vitest.unstubAllGlobals();
  });

  describe('.assertReachable', () => {
    describe('when called, and MailDev answers', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockResolvedValueOnce(Response.json(true));

        result = await maildevMailboxDriver.assertReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fetch()', () => {
        expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
          new URL('http://127.0.0.1:1080/api/healthz'),
          undefined,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and fetch() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));

        try {
          await maildevMailboxDriver.assertReachable();
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('MailDev does not answer', {
            cause: new TypeError('fetch failed'),
          }),
        );
      });
    });
  });

  describe('.deleteMailsTo', () => {
    describe('when called', () => {
      beforeAll(async () => {
        fetchMock
          .mockResolvedValueOnce(buildMailsResponse())
          .mockResolvedValueOnce(Response.json(true));

        await maildevMailboxDriver.deleteMailsTo(RECIPIENT_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the mails of the recipient, then delete each', () => {
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock).toHaveBeenNthCalledWith(
          1,
          MAILS_URL_FIXTURE,
          undefined,
        );
        expect(fetchMock).toHaveBeenNthCalledWith(
          2,
          new URL('http://127.0.0.1:1080/api/email/va5g3pur'),
          { method: 'DELETE' },
        );
      });
    });

    describe('when called, and MailDev refuses to delete', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock
          .mockResolvedValueOnce(buildMailsResponse())
          .mockResolvedValueOnce(new Response('', { status: 500 }));

        try {
          await maildevMailboxDriver.deleteMailsTo(RECIPIENT_FIXTURE);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('MailDev answered 500 to DELETE /api/email/va5g3pur'),
        );
      });
    });
  });

  describe('.waitForMailTo', () => {
    describe('when called, and the mail arrives after a poll', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock
          .mockResolvedValueOnce(Response.json([]))
          .mockResolvedValueOnce(buildMailsResponse());

        result = await maildevMailboxDriver.waitForMailTo(RECIPIENT_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fetch() until the mail arrives', () => {
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock).toHaveBeenLastCalledWith(
          MAILS_URL_FIXTURE,
          undefined,
        );
      });

      it('should return the mail', () => {
        expect(result).toStrictEqual({ id: 'va5g3pur', text: 'mail text' });
      });
    });

    describe('when called, and the mail never arrives', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockImplementation(async (): Promise<Response> =>
          Response.json([]),
        );

        try {
          await maildevMailboxDriver.waitForMailTo(RECIPIENT_FIXTURE);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        fetchMock.mockReset();
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'No mail to admin.ada@seed.pimiento.test arrived within 20 ms',
          ),
        );
      });
    });
  });
});
