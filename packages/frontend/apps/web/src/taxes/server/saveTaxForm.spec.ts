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
vitest.mock(import('./revalidateTaxPages.ts'), () => ({
  revalidateTaxPages: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { revalidateTaxPages } from './revalidateTaxPages.ts';
import { saveTaxForm } from './saveTaxForm.ts';

const PREVIOUS_STATE_FIXTURE: TaxFormState = {
  failureCode: undefined,
  savedCount: 2,
  savedName: undefined,
};

type SaveMock = Mock<
  (accessToken: string, input: object) => Promise<HttpApiResult<TaxItem>>
>;

describe(saveTaxForm, () => {
  describe('having no input', () => {
    describe('when called', () => {
      let result: unknown;
      let saveMock: SaveMock;

      beforeAll(async () => {
        saveMock = vitest.fn();
        result = await saveTaxForm(PREVIOUS_STATE_FIXTURE, undefined, saveMock);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not save', () => {
        expect(saveMock).not.toHaveBeenCalled();
        expect(revalidateTaxPages).not.toHaveBeenCalled();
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

  describe('having an input', () => {
    describe('when called, and save() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );

        result = await saveTaxForm(
          PREVIOUS_STATE_FIXTURE,
          {},
          async () => HttpApiResultFixtures.anyFailure,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call revalidateTaxPages()', () => {
        expect(revalidateTaxPages).not.toHaveBeenCalled();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual({
          failureCode: HttpApiResultFixtures.anyFailure.code,
          savedCount: 2,
          savedName: undefined,
        });
      });
    });

    describe('when called, and save() resolves a success', () => {
      let result: unknown;
      let saveMock: SaveMock;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        saveMock = vitest.fn().mockResolvedValueOnce({
          isSuccess: true,
          value: TaxClassFixtures.any,
        });

        result = await saveTaxForm(
          PREVIOUS_STATE_FIXTURE,
          { name: 'Books' },
          saveMock,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should save with the session token', () => {
        expect(saveMock).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          { name: 'Books' },
        );
      });

      it('should call revalidateTaxPages()', () => {
        expect(revalidateTaxPages).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return the new state', () => {
        expect(result).toStrictEqual({
          failureCode: undefined,
          savedCount: 3,
          savedName: TaxClassFixtures.any.name,
        });
      });
    });
  });
});
