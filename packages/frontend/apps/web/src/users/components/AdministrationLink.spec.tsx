import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { act, cleanup, render, screen } from '@testing-library/react';

import { AdministrationLink } from './AdministrationLink.tsx';

async function renderLink(isAllowed: boolean): Promise<void> {
  const canOpenAdministration: Promise<boolean> = Promise.resolve(isAllowed);

  await act(async (): Promise<void> => {
    render(
      <AdministrationLink canOpenAdministration={canOpenAdministration} />,
    );
  });
}

describe(AdministrationLink, () => {
  describe('having a user who can open the administration', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderLink(true);
      });

      afterAll(() => {
        cleanup();
      });

      it('should link to the administration', () => {
        expect(
          screen
            .getByRole('link', { name: 'Administration' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('having a user who cannot open the administration', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await renderLink(false);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render no link', () => {
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });
});
