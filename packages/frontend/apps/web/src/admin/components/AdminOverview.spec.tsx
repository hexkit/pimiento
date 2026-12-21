import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { Store } from 'lucide-react';

import { type AdminSection } from '../models/AdminSection.ts';
import { AdminOverview } from './AdminOverview.tsx';

describe(AdminOverview, () => {
  describe('having a section', () => {
    let sectionFixture: AdminSection;

    beforeAll(() => {
      sectionFixture = {
        description: 'Manage stores.',
        href: '/admin/stores',
        icon: Store,
        name: 'Stores',
      };
    });

    describe('when called', () => {
      beforeAll(() => {
        render(<AdminOverview sections={[sectionFixture]} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the heading', () => {
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Administration',
        );
      });

      it('should link the section to its page', () => {
        const link: HTMLElement = screen.getByRole('link', {
          name: /^Stores/,
        });

        expect(link.getAttribute('href')).toBe('/admin/stores');
      });
    });
  });
});
