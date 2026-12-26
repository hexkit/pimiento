import { beforeAll, describe, expect, it } from 'vitest';

import { isSeededEmail } from './isSeededEmail.js';

describe(isSeededEmail, () => {
  describe('having an email on the seed domain', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededEmail('admin.ada@seed.pimiento.test');
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });
  });

  describe('having an email that only contains the seed domain', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededEmail('ada@seed.pimiento.test.example.com');
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });

  describe('having an email on a subdomain of another domain', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededEmail('ada@e2e.pimiento.test');
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });
});
