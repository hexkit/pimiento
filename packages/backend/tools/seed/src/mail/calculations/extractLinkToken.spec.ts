import { beforeAll, describe, expect, it } from 'vitest';

import { extractLinkToken } from './extractLinkToken.js';

describe(extractLinkToken, () => {
  describe('having a mail with a link without a token, then a link with a token', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = extractLinkToken({
          id: 'mail-id',
          text: 'See http://localhost:5173/help or http://localhost:5173/verify-email?token=mail-token\n',
        });
      });

      it('should return the token', () => {
        expect(result).toBe('mail-token');
      });
    });
  });

  describe('having a mail without a link with a token', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          extractLinkToken({
            id: 'mail-id',
            text: 'http://localhost:5173/help',
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('Mail mail-id has no link with a token'),
        );
      });
    });
  });
});
