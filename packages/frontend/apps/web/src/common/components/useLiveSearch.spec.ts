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
import { type LiveSearch, useLiveSearch } from './useLiveSearch.ts';

type SearchMock = Mock<(text: string) => Promise<HttpApiResult<string[]>>>;

async function advanceTime(milliseconds: number): Promise<void> {
  await act(async () => {
    await vitest.advanceTimersByTimeAsync(milliseconds);
  });
}

function typeValue(
  hook: RenderHookResult<LiveSearch<string>, unknown>,
  value: string,
): void {
  act(() => {
    hook.result.current.setValue(value);
  });
}

describe(useLiveSearch, () => {
  beforeAll(() => {
    vitest.useFakeTimers();
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when a value shorter than 3 characters is typed', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;

    beforeAll(async () => {
      searchMock = vitest.fn();
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, ' ab ');
      await advanceTime(1000);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should not search', () => {
      expect(searchMock).not.toHaveBeenCalled();
      expect(hook.result.current.isSearching).toBe(false);
      expect(hook.result.current.outcome).toBeUndefined();
    });
  });

  describe('when a value of 3 characters is typed, and the search resolves', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;
    let isSearchingBeforeDelay: boolean;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockResolvedValueOnce({ isSuccess: true, value: ['abc'] });
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, ' abc ');
      await advanceTime(100);
      isSearchingBeforeDelay = hook.result.current.isSearching;
      await advanceTime(200);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should wait for the delay while searching', () => {
      expect(isSearchingBeforeDelay).toBe(true);
    });

    it('should search the trimmed text once', () => {
      expect(searchMock).toHaveBeenCalledExactlyOnceWith('abc');
    });

    it('should return the outcome', () => {
      expect(hook.result.current.isSearching).toBe(false);
      expect(hook.result.current.outcome).toStrictEqual({
        result: { isSuccess: true, value: ['abc'] },
        text: 'abc',
      });
    });
  });

  describe('when two values are typed within the delay', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockResolvedValueOnce({ isSuccess: true, value: ['abcd'] });
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, 'abc');
      await advanceTime(100);
      typeValue(hook, 'abcd');
      await advanceTime(300);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should search only the last value', () => {
      expect(searchMock).toHaveBeenCalledExactlyOnceWith('abcd');
    });
  });

  describe('when a value is typed while an earlier search is pending', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;

    beforeAll(async () => {
      let resolveFirstSearch: (
        result: HttpApiResult<string[]>,
      ) => void = (): void => {};

      searchMock = vitest.fn();
      searchMock
        .mockReturnValueOnce(
          new Promise((resolve: (result: HttpApiResult<string[]>) => void) => {
            resolveFirstSearch = resolve;
          }),
        )
        .mockResolvedValueOnce({ isSuccess: true, value: ['abcd'] });
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, 'abc');
      await advanceTime(300);
      typeValue(hook, 'abcd');
      await advanceTime(300);
      await act(async () => {
        resolveFirstSearch({ isSuccess: true, value: ['abc'] });
      });
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should keep the outcome of the last search', () => {
      expect(hook.result.current.outcome).toStrictEqual({
        result: { isSuccess: true, value: ['abcd'] },
        text: 'abcd',
      });
    });
  });

  describe('when a value is typed, and the search rejects', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, 'abc');
      await advanceTime(300);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should return an "unreachable" outcome', () => {
      expect(hook.result.current.outcome).toStrictEqual({
        result: { code: 'unreachable', isSuccess: false },
        text: 'abc',
      });
    });
  });

  describe('when a long value is shortened below 3 characters', () => {
    let searchMock: SearchMock;
    let hook: RenderHookResult<LiveSearch<string>, unknown>;

    beforeAll(async () => {
      searchMock = vitest.fn();
      searchMock.mockResolvedValueOnce({ isSuccess: true, value: ['abc'] });
      hook = renderHook(() => useLiveSearch(searchMock));

      typeValue(hook, 'abc');
      await advanceTime(300);
      typeValue(hook, 'ab');
      await advanceTime(300);
    });

    afterAll(() => {
      hook.unmount();
    });

    it('should clear the outcome', () => {
      expect(hook.result.current.outcome).toBeUndefined();
    });
  });
});
