import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./TaxClassDeletionButton.tsx'), () => ({
  TaxClassDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./TaxClassForm.tsx'), () => ({
  TaxClassForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./TaxClassSearchForm.tsx'), () => ({
  TaxClassSearchForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { TaxClassDeletionButton } from './TaxClassDeletionButton.tsx';
import { TaxClassDirectory } from './TaxClassDirectory.tsx';
import { TaxClassForm } from './TaxClassForm.tsx';
import { TaxClassSearchForm } from './TaxClassSearchForm.tsx';

const PATH: string = `/admin/stores/${StoreFixtures.any.id}/taxes/classes`;

describe(TaxClassDirectory, () => {
  describe.each<[string, number, string | undefined, string]>([
    [
      'a first page without tax classes',
      1,
      undefined,
      'This store has no tax classes yet. Create the first one.',
    ],
    [
      'a search without matches',
      1,
      'boo',
      'No tax class of this store has a name containing “boo”.',
    ],
    [
      'a later page without tax classes',
      2,
      undefined,
      'There are no more tax classes.',
    ],
  ])(
    'having %s',
    (
      _: string,
      pageFixture: number,
      nameLikeFixture: string | undefined,
      expected: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <TaxClassDirectory
              nameLike={nameLikeFixture}
              storeId={StoreFixtures.any.id}
              taxClassPage={{ items: [], page: pageFixture, pageSize: 20 }}
            />,
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say so', () => {
          expect(screen.getByText(expected)).toBeDefined();
        });

        it('should say what a tax class is for', () => {
          expect(
            screen.getByText(
              /^What an item is for tax purposes, such as Books/,
            ),
          ).toBeDefined();
        });

        it('should offer to create one', () => {
          expect((TaxClassForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
            storeId: StoreFixtures.any.id,
          });
        });
      });
    },
  );

  describe('having a later, full page of a search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <TaxClassDirectory
            nameLike="boo"
            storeId={StoreFixtures.any.id}
            taxClassPage={{
              items: [TaxClassFixtures.any],
              page: 2,
              pageSize: 1,
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render each tax class with its deletion button and its form', () => {
        expect(screen.getByText('Books')).toBeDefined();
        expect(
          (TaxClassDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ taxClass: TaxClassFixtures.any });
        expect((TaxClassForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          storeId: StoreFixtures.any.id,
          taxClass: TaxClassFixtures.any,
        });
      });

      it('should pass the search to the search form', () => {
        expect((TaxClassSearchForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          nameLike: 'boo',
          path: PATH,
        });
      });

      it('should keep the search in the page links', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${PATH}?nameLike=boo&page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${PATH}?nameLike=boo&page=3`);
      });
    });
  });
});
