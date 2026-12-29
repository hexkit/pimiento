import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../actions/deleteTaxItem.ts'), () => ({
  deleteTaxItem: vitest.fn(),
}));
vitest.mock(import('./TaxItemNameSearch.tsx'), () => ({
  TaxItemNameSearch: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxItemDirectory } from './TaxItemDirectory.tsx';

function renderDirectory(
  kind: TaxItemKind,
  taxItemPage: TaxItemPage<TaxItem>,
): void {
  render(
    <TaxItemDirectory
      creationForm={<p>Creation form</p>}
      description="Some items."
      emptyMessage="Nothing yet."
      heading="Items"
      kind={kind}
      storeId={StoreFixtures.any.id}
      taxItemPage={taxItemPage}
    />,
  );
}

describe(TaxItemDirectory, () => {
  describe.each<[TaxItemKind, string, string]>([
    ['tax', 'taxes', 'Delete “Spain without Las Palmas” with its tax rules?'],
    ['taxZone', 'taxes/zones', 'Delete “Spain without Las Palmas”?'],
    [
      'taxRequirement',
      'taxes/requirements',
      'Delete “Spain without Las Palmas”?',
    ],
  ])(
    'having items of kind "%s"',
    (
      kindFixture: TaxItemKind,
      expectedSegment: string,
      expectedPrompt: string,
    ) => {
      describe('when a deletion is asked for', () => {
        beforeAll(async () => {
          renderDirectory(kindFixture, TaxZoneFixtures.anyPage);

          await userEvent.click(
            screen.getByRole('button', {
              name: `Delete ${TaxZoneFixtures.any.name}`,
            }),
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should link each item to its page', () => {
          expect(
            screen
              .getByRole('link', { name: TaxZoneFixtures.any.name })
              .getAttribute('href'),
          ).toBe(
            `/admin/stores/${StoreFixtures.any.id}/${expectedSegment}/${TaxZoneFixtures.any.id}`,
          );
        });

        it('should ask before deleting', () => {
          expect(screen.getByText(expectedPrompt)).toBeDefined();
        });
      });
    },
  );

  describe.each<[string, number, string]>([
    ['an empty first page', 1, 'Nothing yet.'],
    ['an empty later page', 2, 'There are no more tax zones.'],
  ])('having %s', (_: string, pageFixture: number, expected: string) => {
    describe('when called', () => {
      beforeAll(() => {
        renderDirectory('taxZone', {
          items: [],
          page: pageFixture,
          pageSize: 20,
        });
      });

      afterAll(() => {
        cleanup();
      });

      it('should say that it is empty and offer the creation form', () => {
        expect(screen.getByText(expected)).toBeDefined();
        expect(screen.getByText('Creation form')).toBeDefined();
      });
    });
  });
});
