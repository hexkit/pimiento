import { beforeAll, describe, expect, it } from 'vitest';

import { maildevMailsSchema } from './maildevMailsSchema.js';

describe('the MailDev mails schema', () => {
  describe('.safeParse', () => {
    describe('having mails with and without text', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = maildevMailsSchema.safeParse([
            { id: '1', read: false, text: 'mail text' },
            { id: '2' },
          ]);
        });

        it('should return the mails', () => {
          expect(result).toStrictEqual({
            data: [
              { id: '1', text: 'mail text' },
              { id: '2', text: '' },
            ],
            success: true,
          });
        });
      });
    });

    describe('having a value that is not a list of mails', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = maildevMailsSchema.safeParse({ error: 'not found' });
        });

        it('should return a failure', () => {
          expect(result).toMatchObject({ success: false });
        });
      });
    });
  });
});
