import { beforeAll, describe, expect, it } from 'vitest';

import { MailFixtures } from '../fixtures/MailFixtures.js';
import { type Mail } from '../models/Mail.js';
import { extractLinkToken } from './extractLinkToken.js';

describe(extractLinkToken, () => {
  describe('having a mail with a link with a token', () => {
    let mailFixture: Mail;

    beforeAll(() => {
      mailFixture = MailFixtures.any;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = extractLinkToken(mailFixture);
      });

      it('should return the token', () => {
        expect(result).toBe('verification-token');
      });
    });
  });

  describe('having a mail with a link without a token, then a link with a token', () => {
    let mailFixture: Mail;

    beforeAll(() => {
      mailFixture = MailFixtures.withTextWithLinkWithoutTokenAndLinkWithToken;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = extractLinkToken(mailFixture);
      });

      it('should return the token of the second link', () => {
        expect(result).toBe('reset-token');
      });
    });
  });

  describe('having a mail without a link with a token', () => {
    let mailFixture: Mail;

    beforeAll(() => {
      mailFixture = MailFixtures.withTextWithLinkWithoutToken;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          extractLinkToken(mailFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        const expected: Partial<Error> = {
          message:
            'Mail "Verify your email address" to alice@e2e.pimiento.test has no link with a token',
        };

        expect(result).toBeInstanceOf(Error);
        expect(result).toStrictEqual(expect.objectContaining(expected));
      });
    });
  });
});
