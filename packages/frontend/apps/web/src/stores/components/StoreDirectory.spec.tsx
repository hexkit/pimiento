import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('./StoreNameSearch.tsx'), () => ({
  StoreNameSearch: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./StoreCreationForm.tsx'), () => ({
  StoreCreationForm: vitest.fn((): React.JSX.Element => <form />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreDirectory } from './StoreDirectory.tsx';

describe(StoreDirectory, () => {
  describe('having a first page without stores', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreDirectory storePage={{ items: [], page: 1, pageSize: 20 }} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should invite to create the first store', () => {
        expect(
          screen.getByText('There are no stores yet. Create the first one.'),
        ).toBeDefined();
      });

      it('should link back to the administration', () => {
        expect(
          screen
            .getByRole('link', { name: 'Administration' })
            .getAttribute('href'),
        ).toBe('/admin');
      });

      it('should render no page navigation', () => {
        expect(
          screen.queryByRole('navigation', { name: 'Store pages' }),
        ).toBeNull();
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreDirectory
            storePage={{ items: [StoreFixtures.any], page: 2, pageSize: 1 }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link each store to its page', () => {
        expect(
          screen
            .getByRole('link', { name: StoreFixtures.any.name })
            .getAttribute('href'),
        ).toBe(`/admin/stores/${StoreFixtures.any.id}`);
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe('/admin/stores?page=1');
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/admin/stores?page=3');
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StoreDirectory storePage={{ items: [], page: 3, pageSize: 20 }} />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say there are no more stores', () => {
        expect(screen.getByText('There are no more stores.')).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});
