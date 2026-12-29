import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../../../../taxes/components/TaxSectionNav.tsx'),
  () => ({
    TaxSectionNav: vitest.fn((): React.JSX.Element => <div />),
  }),
);

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { TaxSectionNav } from '../../../../../../taxes/components/TaxSectionNav.tsx';
import AdminStoreTaxesLayout from './layout.tsx';

describe(AdminStoreTaxesLayout, () => {
  describe('when called', () => {
    beforeAll(async () => {
      render(
        await AdminStoreTaxesLayout({
          children: <p>Section</p>,
          params: Promise.resolve({ storeId: StoreFixtures.any.id }),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the navigation of the store and the section', () => {
      expect((TaxSectionNav as Mock).mock.calls[0]?.[0]).toStrictEqual({
        storeId: StoreFixtures.any.id,
      });
      expect(screen.getByText('Section')).toBeDefined();
    });
  });
});
