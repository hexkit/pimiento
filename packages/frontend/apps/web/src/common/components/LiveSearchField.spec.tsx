import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./useLiveSearch.ts'), () => ({
  useLiveSearch: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { LiveSearchField } from './LiveSearchField.tsx';
import { type LiveSearch, useLiveSearch } from './useLiveSearch.ts';

const SEARCH_FIXTURE: (
  text: string,
) => Promise<HttpApiResult<readonly string[]>> = async () => ({
  isSuccess: true,
  value: [],
});

function renderLiveSearchField(liveSearch: LiveSearch<string>): void {
  (useLiveSearch as Mock<typeof useLiveSearch<string>>).mockReturnValue(
    liveSearch,
  );

  render(
    <LiveSearchField
      describeFailure={(code: string): string => `Failed: ${code}`}
      describeNoMatch={(text: string): string => `Nothing for ${text}`}
      hint="Hint"
      label="Name"
      listLabel="Matches"
      maxLength={128}
      readItemKey={(item: string): string => item}
      renderItem={(item: string): React.JSX.Element => <span>{item}</span>}
      search={SEARCH_FIXTURE}
    />,
  );
}

describe(LiveSearchField, () => {
  describe('when text is typed', () => {
    let setValueMock: Mock<(value: string) => void>;

    beforeAll(async () => {
      setValueMock = vitest.fn();

      renderLiveSearchField({
        isSearching: false,
        outcome: undefined,
        setValue: setValueMock,
      });

      await userEvent.type(screen.getByLabelText('Name'), 'ab');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call useLiveSearch() with the search', () => {
      expect(useLiveSearch).toHaveBeenCalledWith(SEARCH_FIXTURE);
    });

    it('should set the value on every keystroke', () => {
      expect(setValueMock.mock.calls).toStrictEqual([['a'], ['ab']]);
    });
  });

  describe('having a search in progress', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderLiveSearchField({
          isSearching: true,
          outcome: undefined,
          setValue: vitest.fn(),
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say it is searching', () => {
        expect(screen.getByText('Searching…')).toBeDefined();
      });
    });
  });

  describe('having items found', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderLiveSearchField({
          isSearching: false,
          outcome: {
            result: { isSuccess: true, value: ['abc', 'abcd'] },
            text: 'abc',
          },
          setValue: vitest.fn(),
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render each item in the list', () => {
        expect(screen.getByRole('list', { name: 'Matches' }).textContent).toBe(
          'abcabcd',
        );
      });
    });
  });

  describe('having no items found', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderLiveSearchField({
          isSearching: false,
          outcome: { result: { isSuccess: true, value: [] }, text: 'xyz' },
          setValue: vitest.fn(),
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should describe the empty search', () => {
        expect(screen.getByRole('status').textContent).toBe('Nothing for xyz');
      });
    });
  });

  describe('having a failed search', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderLiveSearchField({
          isSearching: false,
          outcome: {
            result: { code: 'forbidden', isSuccess: false },
            text: 'abc',
          },
          setValue: vitest.fn(),
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the failure', () => {
        expect(screen.getByRole('alert').textContent).toBe('Failed: forbidden');
      });
    });
  });
});
