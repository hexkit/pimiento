import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../currencies/server/currencyHttpApi.ts'), () => ({
  listCurrencies: vitest.fn(),
}));
vitest.mock(import('./findTaxItem.ts'), () => ({ findTaxItem: vitest.fn() }));
vitest.mock(import('./listTaxClasses.ts'), () => ({
  listTaxClasses: vitest.fn(),
}));
vitest.mock(import('./listTaxItems.ts'), () => ({ listTaxItems: vitest.fn() }));
vitest.mock(import('./listTaxRules.ts'), () => ({ listTaxRules: vitest.fn() }));

import { listCurrencies } from '../../currencies/server/currencyHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxAdministrationFixtures } from '../fixtures/TaxAdministrationFixtures.ts';
import { type TaxAdministration } from '../models/TaxAdministration.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { findTaxItem } from './findTaxItem.ts';
import { getTaxAdministration } from './getTaxAdministration.ts';
import { listTaxClasses } from './listTaxClasses.ts';
import { listTaxItems } from './listTaxItems.ts';
import { listTaxRules } from './listTaxRules.ts';

const ADMINISTRATION_FIXTURE: TaxAdministration = TaxAdministrationFixtures.any;

function arrangeReads(): void {
  const { choices, taxRules }: TaxAdministration = ADMINISTRATION_FIXTURE;
  const itemsByKind: Readonly<Record<TaxItemKind, unknown>> = {
    tax: choices.taxes,
    taxRequirement: choices.taxRequirements,
    taxZone: choices.taxZones,
  };

  (listCurrencies as Mock).mockResolvedValueOnce({
    isSuccess: true,
    value: { currencies: choices.currencies },
  });
  (listTaxClasses as Mock).mockResolvedValueOnce({
    isSuccess: true,
    value: choices.taxClasses,
  });
  (listTaxItems as Mock).mockImplementation(
    async (_accessToken: string, _storeId: string, kind: TaxItemKind) => ({
      isSuccess: true,
      value: itemsByKind[kind],
    }),
  );
  (listTaxRules as Mock).mockResolvedValueOnce({
    isSuccess: true,
    value: taxRules,
  });
}

describe(getTaxAdministration, () => {
  describe('when called, and findTaxItem() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeReads();
      (findTaxItem as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.anyFailure,
      );

      result = await getTaxAdministration(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ADMINISTRATION_FIXTURE.tax.id,
      );
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and every read resolves', () => {
    let result: unknown;

    beforeAll(async () => {
      arrangeReads();
      (findTaxItem as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: ADMINISTRATION_FIXTURE.tax,
      });

      result = await getTaxAdministration(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ADMINISTRATION_FIXTURE.tax.id,
      );
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should read the tax and its tax rules', () => {
      expect(findTaxItem).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'tax',
        ADMINISTRATION_FIXTURE.tax.id,
      );
      expect(listTaxRules).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        ADMINISTRATION_FIXTURE.tax.id,
      );
    });

    it('should return the tax, its tax rules and the choices of its forms', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ADMINISTRATION_FIXTURE,
      });
    });
  });
});
