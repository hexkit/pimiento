import { beforeAll, describe, expect, it } from 'vitest';

import { type Mail } from '../models/Mail.js';
import { maildevMailsSchema } from './maildevMailsSchema.js';

describe('the MailDev mails schema', () => {
  describe('.safeParse', () => {
    describe('having MailDev mails', () => {
      let maildevMailsFixture: unknown;

      beforeAll(() => {
        maildevMailsFixture = [
          {
            id: 'va5g3pur',
            read: false,
            subject: 'Reset your password',
            text: 'mail text',
            to: [{ address: 'alice@e2e.pimiento.test', name: '' }],
          },
        ];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = maildevMailsSchema.safeParse(maildevMailsFixture);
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

          expect(result).toStrictEqual({ data: expected, success: true });
        });
      });
    });

    describe('having a MailDev mail without text', () => {
      let maildevMailsFixture: unknown;

      beforeAll(() => {
        maildevMailsFixture = [
          {
            id: 'va5g3pur',
            subject: 'Reset your password',
            to: [{ address: 'alice@e2e.pimiento.test' }],
          },
        ];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = maildevMailsSchema.safeParse(maildevMailsFixture);
        });

        it('should return mails with empty text', () => {
          const expected: Mail[] = [
            {
              id: 'va5g3pur',
              recipients: ['alice@e2e.pimiento.test'],
              subject: 'Reset your password',
              text: '',
            },
          ];

          expect(result).toStrictEqual({ data: expected, success: true });
        });
      });
    });

    describe('having a value that is not a list of mails', () => {
      let maildevMailsFixture: unknown;

      beforeAll(() => {
        maildevMailsFixture = { error: 'not found' };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = maildevMailsSchema.safeParse(maildevMailsFixture);
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });
  });
});
