import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/SiteHeader.tsx'), () => ({
  SiteHeader: vitest.fn<() => Promise<React.JSX.Element>>(),
}));
vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { SiteHeader } from '../../common/components/SiteHeader.tsx';
import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import ShopLayout from './layout.tsx';

describe(ShopLayout, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);

      render(
        await ShopLayout({
          children: <p>Page</p>,
          params: Promise.resolve({}),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render SiteHeader with the public HTTP API URL', () => {
      expect((SiteHeader as Mock).mock.calls[0]?.[0]).toStrictEqual({
        httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
      });
    });

    it('should render the page above the footer', () => {
      expect(screen.getByRole('main').textContent).toBe('Page');
      expect(screen.getByRole('contentinfo')).toBeDefined();
    });
  });
});
