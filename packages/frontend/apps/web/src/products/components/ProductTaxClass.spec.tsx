import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type EffectiveTaxClass, type TaxClass } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { ProductTaxClass } from './ProductTaxClass.tsx';

const CATEGORY_CHOICE_FIXTURE: SelectChoice = {
  label: 'Paper / Notebooks',
  value: '4a18e90a-263d-4ebf-896a-45566778899a',
};
const EFFECTIVE_TAX_CLASS_FIXTURE: EffectiveTaxClass = {
  productCategoryId: CATEGORY_CHOICE_FIXTURE.value,
  taxClassId: TaxClassFixtures.any.id,
};
const NO_TAX_CLASS_TEXT: string =
  'None. This product gets the general tax rules.';

describe(ProductTaxClass, () => {
  describe.each<
    [
      string,
      EffectiveTaxClass | null,
      TaxClass | undefined,
      SelectChoice[],
      string,
    ]
  >([
    [
      'a tax class and its category',
      EFFECTIVE_TAX_CLASS_FIXTURE,
      TaxClassFixtures.any,
      [CATEGORY_CHOICE_FIXTURE],
      'Books, from Paper / Notebooks',
    ],
    [
      'a tax class and no category',
      EFFECTIVE_TAX_CLASS_FIXTURE,
      TaxClassFixtures.any,
      [],
      'Books',
    ],
    [
      'no effective tax class',
      null,
      undefined,
      [CATEGORY_CHOICE_FIXTURE],
      NO_TAX_CLASS_TEXT,
    ],
    [
      'an effective tax class that was deleted',
      EFFECTIVE_TAX_CLASS_FIXTURE,
      undefined,
      [CATEGORY_CHOICE_FIXTURE],
      NO_TAX_CLASS_TEXT,
    ],
  ])(
    'having %s',
    (
      _: string,
      effectiveTaxClassFixture: EffectiveTaxClass | null,
      taxClassFixture: TaxClass | undefined,
      categoryChoicesFixture: SelectChoice[],
      expectedText: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductTaxClass
              categoryChoices={categoryChoicesFixture}
              effectiveTaxClass={effectiveTaxClassFixture}
              taxClass={taxClassFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should show the tax class and where it comes from', () => {
          expect(screen.getByText(expectedText)).toBeDefined();
        });
      });
    },
  );
});
