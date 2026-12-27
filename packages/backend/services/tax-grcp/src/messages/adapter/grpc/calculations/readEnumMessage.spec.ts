import { beforeAll, describe, expect, it } from 'vitest';

import { TaxMessageInvalidError } from '../models/TaxMessageInvalidError.js';
import { readEnumMessage } from './readEnumMessage.js';

describe(readEnumMessage, () => {
  describe('having a message of a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readEnumMessage({ a: 'A', b: 'B' }, 'B');
      });

      it('should return the value', () => {
        expect(result).toBe('b');
      });
    });
  });

  describe('having a message of no value', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          readEnumMessage({ a: 'A' }, 'UNSPECIFIED');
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
