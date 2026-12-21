import { beforeAll, describe, expect, it } from 'vitest';

import { readProblemCode } from './readProblemCode.ts';

describe(readProblemCode, () => {
  describe('having a problem body with a known code', () => {
    let bodyFixture: unknown;

    beforeAll(() => {
      bodyFixture = {
        code: 'too-many-attempts',
        status: 429,
        title: 'Too Many Requests',
        type: 'about:blank',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readProblemCode(bodyFixture);
      });

      it('should return the code', () => {
        expect(result).toBe('too-many-attempts');
      });
    });
  });

  describe('having a problem body with a store code', () => {
    let bodyFixture: unknown;

    beforeAll(() => {
      bodyFixture = {
        code: 'store-not-found',
        status: 404,
        title: 'Not Found',
        type: 'about:blank',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readProblemCode(bodyFixture);
      });

      it('should return the code', () => {
        expect(result).toBe('store-not-found');
      });
    });
  });

  describe('having a problem body with an unknown code', () => {
    let bodyFixture: unknown;

    beforeAll(() => {
      bodyFixture = { code: 'unknown-code' };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readProblemCode(bodyFixture);
      });

      it('should return "internal-error"', () => {
        expect(result).toBe('internal-error');
      });
    });
  });

  describe('having a body without a code', () => {
    let bodyFixture: unknown;

    beforeAll(() => {
      bodyFixture = { message: 'Bad gateway' };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readProblemCode(bodyFixture);
      });

      it('should return "internal-error"', () => {
        expect(result).toBe('internal-error');
      });
    });
  });

  describe('having an undefined body', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readProblemCode(undefined);
      });

      it('should return "internal-error"', () => {
        expect(result).toBe('internal-error');
      });
    });
  });
});
