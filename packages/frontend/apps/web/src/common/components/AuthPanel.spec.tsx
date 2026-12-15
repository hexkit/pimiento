import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { AuthPanel } from './AuthPanel.tsx';

describe(AuthPanel, () => {
  describe('having a footer', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <AuthPanel description="Description" footer="Footer" title="Title">
            Content
          </AuthPanel>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the title, description, content and footer', () => {
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Title',
        );
        expect(screen.getByText('Description')).toBeDefined();
        expect(screen.getByText('Content')).toBeDefined();
        expect(screen.getByText('Footer')).toBeDefined();
      });
    });
  });

  describe('having no footer', () => {
    describe('when called', () => {
      let container: HTMLElement;

      beforeAll(() => {
        ({ container } = render(
          <AuthPanel description="Description" title="Title">
            Content
          </AuthPanel>,
        ));
      });

      afterAll(() => {
        cleanup();
      });

      it('should render no footer', () => {
        expect(container.querySelector('.border-t')).toBeNull();
      });
    });
  });
});
