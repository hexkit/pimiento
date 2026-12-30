import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  useSearchParams: vitest.fn(),
}));
vitest.mock(import('./SearchCombobox.tsx'), () => ({
  SearchCombobox: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render } from '@testing-library/react';
import { useSearchParams } from 'next/navigation';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { SearchBox } from './SearchBox.tsx';
import { SearchCombobox } from './SearchCombobox.tsx';

describe(SearchBox, () => {
  describe.each<[string, string, string]>([
    ['no text in the URL', '', ''],
    ['a text in the URL', 'q=red+shirt&page=2', 'red shirt'],
  ])('having %s', (_: string, queryFixture: string, expected: string) => {
    describe('when called', () => {
      beforeAll(() => {
        (useSearchParams as Mock).mockReturnValue(
          new URLSearchParams(queryFixture),
        );

        render(
          <SearchBox
            httpApiUrl={WebEnvironmentFixtures.any.publicHttpApiUrl}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should render SearchCombobox with the text', () => {
        expect((SearchCombobox as Mock).mock.calls[0]?.[0]).toStrictEqual({
          httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
          initialText: expected,
        });
      });
    });
  });
});
