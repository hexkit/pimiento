import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/server/findAdministeredStore.ts'),
  () => ({
    findAdministeredStore: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../stores/components/StoreWorkspace.tsx'),
  () => ({
    StoreWorkspace: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { HttpApiResultFixtures } from '../../../../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreWorkspace } from '../../../../../stores/components/StoreWorkspace.tsx';
import { StoreFixtures } from '../../../../../stores/fixtures/StoreFixtures.ts';
import { findAdministeredStore } from '../../../../../stores/server/findAdministeredStore.ts';
import { readStoreAdministrationResult } from '../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreLayout from './layout.tsx';

describe(AdminStoreLayout, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        findAdministeredStore as Mock<typeof findAdministeredStore>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.any,
      });
      (
        readStoreAdministrationResult as Mock<
          typeof readStoreAdministrationResult
        >
      ).mockReturnValueOnce(StoreFixtures.any);

      result = await AdminStoreLayout({
        children: <p>Section</p>,
        params: Promise.resolve({ storeId: StoreFixtures.any.id }),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findAdministeredStore() with the session token and the store id', () => {
      expect(findAdministeredStore).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
      );
    });

    it('should call readStoreAdministrationResult() with the result', () => {
      expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith({
        isSuccess: true,
        value: StoreFixtures.any,
      });
    });

    it('should render StoreWorkspace with the store and the section', () => {
      expect(result).toStrictEqual(
        <StoreWorkspace store={StoreFixtures.any}>
          <p>Section</p>
        </StoreWorkspace>,
      );
    });
  });

  describe('when called, and findAdministeredStore() resolves a failure', () => {
    let thrown: unknown;
    let errorFixture: Error;

    beforeAll(async () => {
      errorFixture = new Error('NEXT_HTTP_ERROR_FALLBACK;404');

      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeStoreNotFound);
      (
        readStoreAdministrationResult as Mock<
          typeof readStoreAdministrationResult
        >
      ).mockImplementationOnce((): never => {
        throw errorFixture;
      });

      try {
        await AdminStoreLayout({
          children: <p>Section</p>,
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
        });
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call readStoreAdministrationResult() with the failure', () => {
      expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith(
        HttpApiResultFixtures.withCodeStoreNotFound,
      );
    });

    it('should throw what readStoreAdministrationResult() throws', () => {
      expect(thrown).toBe(errorFixture);
    });
  });
});
