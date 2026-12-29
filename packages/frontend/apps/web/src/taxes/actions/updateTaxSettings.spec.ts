import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/revalidateTaxPages.ts'), () => ({
  revalidateTaxPages: vitest.fn(),
}));
vitest.mock(import('../server/taxItemHttpApi.ts'), () => ({
  updateTaxItem: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { updateTaxItem } from '../server/taxItemHttpApi.ts';
import { updateTaxSettings } from './updateTaxSettings.ts';

const PREVIOUS_STATE_FIXTURE: TaxFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

describe(updateTaxSettings, () => {
  describe('having incomplete fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await updateTaxSettings(
          PREVIOUS_STATE_FIXTURE,
          FormDataFixtures.withFields([
            ['steps.keys', '0'],
            ['relations.keys', '0'],
          ]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call the HTTP API', () => {
        expect(updateTaxItem).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        expect(result).toStrictEqual({
          failureCode: 'invalid-request',
          savedCount: 2,
          savedName: undefined,
        });
      });
    });
  });

  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (updateTaxItem as Mock).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxFixtures.any,
        });

        result = await updateTaxSettings(
          PREVIOUS_STATE_FIXTURE,
          FormDataFixtures.withFields([
            ['storeId', StoreFixtures.any.id],
            ['id', TaxFixtures.any.id],
            ['name', 'Spanish VAT'],
            ['effect', 'charge'],
            ['isNeverIncluded', 'true'],
            ['place', 'destination'],
            ['roundingLevel', 'line'],
            ['roundingMode', 'half-up'],
            ['taxZoneId', 'zone-id'],
          ]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call the HTTP API with the session token and the fields', () => {
        expect(updateTaxItem).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          'tax',
          TaxFixtures.any.id,
          {
            effect: 'charge',
            isNeverIncluded: true,
            name: 'Spanish VAT',
            place: 'destination',
            rounding: { level: 'line', mode: 'half-up' },
            taxZoneId: 'zone-id',
          },
        );
      });

      it('should return the new state', () => {
        expect(result).toStrictEqual({
          failureCode: undefined,
          savedCount: 3,
          savedName: TaxFixtures.any.name,
        });
      });
    });
  });
});
