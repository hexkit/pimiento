import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { Panel } from './Panel.tsx';

describe(Panel, () => {
  describe('having a description', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <Panel description="Everything for sale." heading="Products">
            <p>Content</p>
          </Panel>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a region named by its heading', () => {
        expect(
          screen.getByRole('region', { name: 'Products' }).textContent,
        ).toBe('ProductsEverything for sale.Content');
      });
    });
  });

  describe('having no description', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <Panel heading="Products" isWide>
            <p>Content</p>
          </Panel>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render only the heading and the content', () => {
        expect(
          screen.getByRole('region', { name: 'Products' }).textContent,
        ).toBe('ProductsContent');
      });
    });
  });
});
