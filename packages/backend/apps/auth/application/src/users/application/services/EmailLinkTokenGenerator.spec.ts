import { beforeAll, describe, expect, it } from 'vitest';

import { EmailLinkTokenGenerator } from './EmailLinkTokenGenerator.js';

describe(EmailLinkTokenGenerator, () => {
  let emailLinkTokenGenerator: EmailLinkTokenGenerator;

  beforeAll(() => {
    emailLinkTokenGenerator = new EmailLinkTokenGenerator();
  });

  describe('.generate', () => {
    describe('when called twice', () => {
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        firstResult = emailLinkTokenGenerator.generate();
        secondResult = emailLinkTokenGenerator.generate();
      });

      it('should return 43 base64url characters', () => {
        expect(firstResult).toMatch(/^[A-Za-z0-9_-]{43}$/);
      });

      it('should return a different token each time', () => {
        expect(secondResult).not.toBe(firstResult);
      });
    });
  });
});
