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
vitest.mock(import('../server/taxRuleHttpApi.ts'), () => ({
  updateTaxRule: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { updateTaxRule as updateTaxRuleInHttpApi } from '../server/taxRuleHttpApi.ts';
import { updateTaxRule } from './updateTaxRule.ts';

const PREVIOUS_STATE_FIXTURE: TaxFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

describe(updateTaxRule, () => {
  describe('having incomplete fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await updateTaxRule(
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
        expect(updateTaxRuleInHttpApi).not.toHaveBeenCalled();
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
        (updateTaxRuleInHttpApi as Mock).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxRuleFixtures.any,
        });

        result = await updateTaxRule(
          PREVIOUS_STATE_FIXTURE,
          FormDataFixtures.withFields([
            ['storeId', StoreFixtures.any.id],
            ['taxId', TaxFixtures.any.id],
            ['taxRuleId', TaxRuleFixtures.any.id],
            ['name', 'Shipping'],
            ['rank', '40'],
            ['treatment.kind', 'follow-items'],
          ]),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call the HTTP API with the session token and the fields', () => {
        expect(updateTaxRuleInHttpApi).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
          TaxFixtures.any.id,
          TaxRuleFixtures.any.id,
          {
            match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
            name: 'Shipping',
            rank: 40,
            treatment: { type: 'follow-items' },
            validity: { from: null, to: null },
          },
        );
      });

      it('should return the new state', () => {
        expect(result).toStrictEqual({
          failureCode: undefined,
          savedCount: 3,
          savedName: TaxRuleFixtures.any.name,
        });
      });
    });
  });
});
