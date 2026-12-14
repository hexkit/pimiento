import { beforeAll, describe, expect, it } from 'vitest';

import { EmailVerificationTokenGenerator } from './EmailVerificationTokenGenerator.js';

describe(EmailVerificationTokenGenerator, () => {
  let emailVerificationTokenGenerator: EmailVerificationTokenGenerator;

  beforeAll(() => {
    emailVerificationTokenGenerator = new EmailVerificationTokenGenerator();
  });

  describe('.generate', () => {
    describe('when called twice', () => {
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        firstResult = emailVerificationTokenGenerator.generate();
        secondResult = emailVerificationTokenGenerator.generate();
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
