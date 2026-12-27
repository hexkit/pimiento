import { beforeAll, describe, expect, it } from 'vitest';

import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxLine } from '../models/TaxLine.js';
import { buildTaxLines } from './buildTaxLines.js';

const MADRID_FIXTURE: TaxAddress = TaxableOrderFixtures.madrid;
const FRANCE_FIXTURE: TaxAddress = {
  ...TaxAddressFixtures.empty,
  countryCode: 'FR',
};
const SITE_FIXTURE: TaxAddress = {
  ...TaxAddressFixtures.empty,
  countryCode: 'PT',
};

describe(buildTaxLines, () => {
  describe('having an order with every kind of supply and a shipping charge', () => {
    describe('when called', () => {
      let result: TaxLine[];

      beforeAll(() => {
        result = buildTaxLines({
          ...TaxableOrderFixtures.any,
          buyer: { ...TaxableOrderFixtures.any.buyer, address: FRANCE_FIXTURE },
          deliveries: [
            {
              charges: [TaxableOrderFixtures.anyShippingCharge],
              destination: MADRID_FIXTURE,
              id: 'delivery',
              origin: FRANCE_FIXTURE,
            },
          ],
          items: [
            { ...TaxableOrderFixtures.anyItem, id: 'delivered' },
            {
              ...TaxableOrderFixtures.anyItem,
              amount: { decimals: 2, value: 0n },
              id: 'free',
            },
            {
              ...TaxableOrderFixtures.anyItem,
              id: 'on site',
              supply: { address: SITE_FIXTURE, type: TaxSupplyKind.onSite },
            },
            {
              ...TaxableOrderFixtures.anyItem,
              id: 'remote',
              supply: { type: TaxSupplyKind.remote },
            },
          ],
        });
      });

      it('should return the items and then the shipping charges, with their places', () => {
        expect(
          result.map((line: TaxLine): unknown => [
            line.type,
            line.id,
            line.supplyKind,
            line.addressByPlace[TaxPlace.origin].countryCode,
            line.addressByPlace[TaxPlace.destination].countryCode,
            line.addressByPlace[TaxPlace.buyer].countryCode,
            line.addressByPlace[TaxPlace.seller].countryCode,
          ]),
        ).toStrictEqual([
          ['item', 'delivered', 'delivery', 'FR', 'ES', 'FR', 'ES'],
          ['item', 'free', 'delivery', 'FR', 'ES', 'FR', 'ES'],
          ['item', 'on site', 'on_site', 'PT', 'PT', 'FR', 'ES'],
          ['item', 'remote', 'remote', 'ES', 'FR', 'FR', 'ES'],
          ['shipping_charge', 'courier', 'delivery', 'FR', 'ES', 'FR', 'ES'],
        ]);
      });

      it('should follow the items of the delivery that have an amount', () => {
        expect(
          result.at(-1)?.followedItems.map((line: TaxLine): string => line.id),
        ).toStrictEqual(['delivered']);
      });
    });
  });

  describe('having an item of an unknown delivery', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildTaxLines({ ...TaxableOrderFixtures.any, deliveries: [] });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxableOrderInvalidError', () => {
        expect(TaxableOrderInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});
