import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { PageNavigation } from './PageNavigation.tsx';

const PATH_FIXTURE: string = '/admin/stores';

describe(PageNavigation, () => {
  describe('having the first page and no next page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage={false}
            label="Store pages"
            page={1}
            path={PATH_FIXTURE}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render no navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });
    });
  });

  describe('having the first page and a next page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage
            label="Store pages"
            page={1}
            path={PATH_FIXTURE}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link only to the next page', () => {
        expect(screen.queryByRole('link', { name: 'Previous' })).toBeNull();
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/admin/stores?page=2');
      });
    });
  });

  describe('having a later page and a next page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage
            label="Store pages"
            page={2}
            path={PATH_FIXTURE}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should label the navigation', () => {
        expect(
          screen.getByRole('navigation', { name: 'Store pages' }),
        ).toBeDefined();
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe('/admin/stores?page=1');
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/admin/stores?page=3');
      });

      it('should show the page number', () => {
        expect(screen.getByText('Page 2')).toBeDefined();
      });
    });
  });

  describe('having a later page and no next page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage={false}
            label="Store pages"
            page={3}
            path={PATH_FIXTURE}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should link only to the previous page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe('/admin/stores?page=2');
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });

  describe('having a query', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage
            label="Store pages"
            page={1}
            path={PATH_FIXTURE}
            query={{ nameLike: 'a&b' }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the query in the links', () => {
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/admin/stores?nameLike=a%26b&page=2');
      });
    });
  });

  describe('having a page parameter and a query with the pages of two lists', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PageNavigation
            hasNextPage
            label="Tag pages"
            page={2}
            pageParameter="tagPage"
            path={PATH_FIXTURE}
            query={{ page: '4', tagPage: '2' }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should change only the page of its list', () => {
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe('/admin/stores?page=4&tagPage=3');
      });
    });
  });
});
