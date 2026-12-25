import { beforeAll, describe, expect, it } from 'vitest';

import { isSeededStoreName } from './isSeededStoreName.js';

describe(isSeededStoreName, () => {
  describe('having a name that ends with the seed suffix', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededStoreName('Harbor & Pine [seed]');
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });
  });

  describe('having a name with the seed mark elsewhere', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededStoreName('[seed] catalog');
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });

  describe('having a name with the seed mark in another case', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isSeededStoreName('Harbor & Pine [SEED]');
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });
});
