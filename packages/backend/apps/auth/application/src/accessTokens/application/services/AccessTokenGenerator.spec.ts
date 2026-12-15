import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenGenerator } from './AccessTokenGenerator.js';

describe(AccessTokenGenerator, () => {
  let accessTokenGenerator: AccessTokenGenerator;

  beforeAll(() => {
    accessTokenGenerator = new AccessTokenGenerator();
  });

  describe('.generate', () => {
    describe('when called', () => {
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        firstResult = accessTokenGenerator.generate();
        secondResult = accessTokenGenerator.generate();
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
