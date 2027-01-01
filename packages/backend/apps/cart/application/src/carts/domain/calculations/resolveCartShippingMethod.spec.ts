import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { CartResolutionContextFixtures } from '../../application/fixtures/CartResolutionContextFixtures.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { CartShippingMethodIssue } from '../models/CartShippingMethodIssue.js';
import { resolveCartShippingMethod } from './resolveCartShippingMethod.js';

describe(resolveCartShippingMethod, () => {
  describe('having a shipping method that can be used', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCartShippingMethod(
          CartFixtures.any,
          CartFixtures.anyShippingMethod,
          ResolvedCartFixtures.any.items,
          CartResolutionContextFixtures.any,
        );
      });

      it('should return the current shipping method', () => {
        expect(result).toStrictEqual(
          ResolvedCartFixtures.any.shippingMethods[0],
        );
      });
    });
  });

  describe('having everything wrong', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = resolveCartShippingMethod(
          CartFixtures.any,
          CartFixtures.anyShippingMethod,
          [],
          {
            ...CartResolutionContextFixtures.any,
            coveringServiceZoneIds: new Set<string>(),
            pricesByPriceSetId: new Map(),
          },
        );
      });

      it('should return every issue', () => {
        expect(result).toMatchObject({
          amount: null,
          issues: [
            CartShippingMethodIssue.shippingAddressNotCovered,
            CartShippingMethodIssue.priceNotFound,
            CartShippingMethodIssue.shippingProfileNotUsed,
          ],
        });
      });
    });
  });
});
