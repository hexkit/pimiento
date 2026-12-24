import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../models/HttpApiResult.ts';
import { describeHttpApiFailure } from './describeHttpApiFailure.ts';

describe(describeHttpApiFailure, () => {
  describe('having code "authentication-failed"', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeHttpApiFailure('authentication-failed');
      });

      it('should return a message', () => {
        expect(result).toBe('That email and password do not match.');
      });
    });
  });

  describe('having code "unreachable"', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeHttpApiFailure('unreachable');
      });

      it('should return a message', () => {
        expect(result).toBe(
          'We could not reach Pimiento. Check your connection and try again.',
        );
      });
    });
  });

  describe.each<[string, string]>([
    [
      'invalid-store',
      'Use a store name of 1 to 128 characters, with no spaces at the start or end.',
    ],
    ['store-name-already-used', 'A store with that name already exists.'],
    ['store-not-found', 'We could not find that store.'],
    ['user-not-found', 'We could not find that user.'],
    ['fulfillment-set-not-found', 'We could not find that fulfillment set.'],
    ['service-zone-not-found', 'We could not find that service zone.'],
    ['geo-zone-not-found', 'We could not find that geo zone.'],
    ['shipping-profile-not-found', 'We could not find that shipping profile.'],
    ['shipping-option-not-found', 'We could not find that shipping option.'],
    ['currency-not-found', 'We could not find that currency.'],
    [
      'price-region-country-already-used',
      'Another price region already has one of those countries.',
    ],
    ['price-region-not-found', 'We could not find that price region.'],
    ['currency-code-already-used', 'A currency with that code already exists.'],
    [
      'currency-symbol-already-used',
      'A currency with that symbol already exists.',
    ],
    [
      'currency-in-use',
      'Some prices or price regions use that currency, so it cannot be deleted.',
    ],
    [
      'cannot-delete-current-user',
      'Something went wrong on our side. Please try again in a moment.',
    ],
  ])('having code "%s"', (code: string, message: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeHttpApiFailure(code as HttpApiFailureCode);
      });

      it('should return a message', () => {
        expect(result).toBe(message);
      });
    });
  });
});
