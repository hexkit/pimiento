import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { act, renderHook, type RenderHookResult } from '@testing-library/react';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ItemPage } from '../models/ItemPage.ts';
import {
  type PagedLiveSearch,
  usePagedLiveSearch,
} from './usePagedLiveSearch.ts';

type SearchMock = Mock<
  (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ItemPage<string>>>
>;
type Hook = RenderHookResult<PagedLiveSearch<string>, unknown>;

function buildResult(
  item: string,
  page: number = 1,
): HttpApiResult<ItemPage<string>> {
  return { isSuccess: true, value: { items: [item], page, pageSize: 1 } };
}

async function advanceTime(milliseconds: number): Promise<void> {
  await act(async () => {
    await vitest.advanceTimersByTimeAsync(milliseconds);
  });
}

function typeValue(hook: Hook, value: string): void {
  act(() => {
    hook.result.current.setValue(value);
  });
}

describe(usePagedLiveSearch, () => {
  beforeAll(() => {
    vitest.useFakeTimers();
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called', () => {
    let hook: Hook;
    let isSearchingAtFirst: boolean;
    let searchMock: SearchMock;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockResolvedValueOnce(buildResult('abc'));
      hook = renderHook(() => usePagedLiveSearch(searchMock));
      isSearchingAtFirst = hook.result.current.isSearching;

      await advanceTime(0);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should list the first page at once', () => {
      expect(isSearchingAtFirst).toBe(true);
      expect(searchMock).toHaveBeenCalledExactlyOnceWith(undefined, 1);
      expect(hook.result.current.isSearching).toBe(false);
      expect(hook.result.current.outcome).toStrictEqual({
        result: buildResult('abc'),
        text: undefined,
      });
    });
  });

  describe('when only spaces are typed', () => {
    let hook: Hook;
    let searchMock: SearchMock;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockResolvedValueOnce(buildResult('abc'));
      hook = renderHook(() => usePagedLiveSearch(searchMock));

      await advanceTime(0);
      typeValue(hook, '   ');
      await advanceTime(1000);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should not search again', () => {
      expect(searchMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('when a value is typed on a later page', () => {
    let hook: Hook;
    let searchMock: SearchMock;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock
        .mockResolvedValueOnce(buildResult('abc'))
        .mockResolvedValueOnce(buildResult('abd', 2))
        .mockResolvedValueOnce(buildResult('xyz'));
      hook = renderHook(() => usePagedLiveSearch(searchMock));

      await advanceTime(0);
      act(() => {
        hook.result.current.setPage(2);
      });
      await advanceTime(0);
      typeValue(hook, 'xy');
      typeValue(hook, ' xyz ');
      await advanceTime(300);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should search the first page of the trimmed text', () => {
      expect(searchMock.mock.calls).toStrictEqual([
        [undefined, 1],
        [undefined, 2],
        ['xyz', 1],
      ]);
      expect(hook.result.current.outcome).toStrictEqual({
        result: buildResult('xyz'),
        text: 'xyz',
      });
    });
  });

  describe('when a value is typed while an earlier search is pending', () => {
    let hook: Hook;

    beforeAll(async () => {
      let resolveFirstSearch: (
        result: HttpApiResult<ItemPage<string>>,
      ) => void = (): void => {};
      const searchMock: SearchMock = vitest.fn();

      searchMock
        .mockReturnValueOnce(
          new Promise(
            (
              resolve: (result: HttpApiResult<ItemPage<string>>) => void,
            ): void => {
              resolveFirstSearch = resolve;
            },
          ),
        )
        .mockResolvedValueOnce(buildResult('xyz'));
      hook = renderHook(() => usePagedLiveSearch(searchMock));

      await advanceTime(0);
      typeValue(hook, 'xyz');
      await advanceTime(300);
      await act(async () => {
        resolveFirstSearch(buildResult('abc'));
      });
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should keep the outcome of the last search', () => {
      expect(hook.result.current.outcome).toStrictEqual({
        result: buildResult('xyz'),
        text: 'xyz',
      });
    });
  });
});
