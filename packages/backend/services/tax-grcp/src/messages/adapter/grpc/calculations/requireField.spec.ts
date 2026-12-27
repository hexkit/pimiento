import { beforeAll, describe, expect, it } from 'vitest';

import { TaxMessageInvalidError } from '../models/TaxMessageInvalidError.js';
import { requireField } from './requireField.js';

describe(requireField, () => {
  describe('having a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireField(0);
      });

      it('should return the value', () => {
        expect(result).toBe(0);
      });
    });
  });

  describe('having no value', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          requireField(undefined);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxMessageInvalidError', () => {
        expect(TaxMessageInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});
