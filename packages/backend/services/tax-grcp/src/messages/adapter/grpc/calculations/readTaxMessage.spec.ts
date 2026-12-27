import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassInvalidError } from '@pimiento/backend-tax-application';

import { TaxMessageInvalidError } from '../models/TaxMessageInvalidError.js';
import { readTaxMessage } from './readTaxMessage.js';

describe(readTaxMessage, () => {
  describe('having a valid message', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readTaxMessage((): string => 'value', TaxClassInvalidError);
      });

      it('should return what it reads', () => {
        expect(result).toBe('value');
      });
    });
  });

  describe.each<[string, Error, string]>([
    [
      'an invalid message',
      new TaxMessageInvalidError(),
      'TaxClassInvalidError',
    ],
    ['another error', new TypeError('error fixture'), 'TypeError'],
  ])('having %s', (_: string, errorFixture: Error, expectedName: string) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          readTaxMessage((): never => {
            throw errorFixture;
          }, TaxClassInvalidError);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it(`should throw a ${expectedName}`, () => {
        expect(thrown).toMatchObject({ name: expectedName });
      });
    });
  });
});
