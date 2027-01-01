import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { HttpApiResultFixtures } from '../fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { readEveryHttpApiPage } from './readEveryHttpApiPage.ts';

type ReadPage = (
  page: number,
  pageSize: number,
) => Promise<HttpApiResult<{ hasNextPage?: boolean; items: number[] }>>;

const FULL_PAGE_ITEMS_FIXTURE: number[] = Array.from(
  { length: 50 },
  (_: unknown, index: number): number => index,
);

describe(readEveryHttpApiPage, () => {
  let readPageMock: Mock<ReadPage>;

  beforeAll(() => {
    readPageMock = vitest.fn<ReadPage>();
  });

  describe('when called, and readPage() resolves a full page and a partial page', () => {
    let result: unknown;

    beforeAll(async () => {
      readPageMock
        .mockResolvedValueOnce({
          isSuccess: true,
          value: { items: FULL_PAGE_ITEMS_FIXTURE },
        })
        .mockResolvedValueOnce({ isSuccess: true, value: { items: [50] } });

      result = await readEveryHttpApiPage(readPageMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call readPage() per page', () => {
      expect(readPageMock).toHaveBeenCalledTimes(2);
      expect(readPageMock).toHaveBeenNthCalledWith(1, 1, 50);
      expect(readPageMock).toHaveBeenNthCalledWith(2, 2, 50);
    });

    it('should return the items of both pages', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [...FULL_PAGE_ITEMS_FIXTURE, 50],
      });
    });
  });

  describe('when called, and readPage() resolves a partial page that has a next page and a full page that has none', () => {
    let result: unknown;

    beforeAll(async () => {
      readPageMock
        .mockResolvedValueOnce({
          isSuccess: true,
          value: { hasNextPage: true, items: [50] },
        })
        .mockResolvedValueOnce({
          isSuccess: true,
          value: { hasNextPage: false, items: FULL_PAGE_ITEMS_FIXTURE },
        });

      result = await readEveryHttpApiPage(readPageMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call readPage() per page', () => {
      expect(readPageMock).toHaveBeenCalledTimes(2);
    });

    it('should return the items of both pages', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [50, ...FULL_PAGE_ITEMS_FIXTURE],
      });
    });
  });

  describe('when called, and readPage() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      readPageMock.mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await readEveryHttpApiPage(readPageMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });
});
