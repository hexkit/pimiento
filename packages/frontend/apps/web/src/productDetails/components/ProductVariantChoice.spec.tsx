import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type PublishedProductVariant } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { type ChosenValueIds } from '../models/ChosenValueIds.ts';
import { ProductVariantChoice } from './ProductVariantChoice.tsx';

const [MEDIUM_VALUE, LARGE_VALUE] = PublishedProductFixtures.sizeOption.values;
const [RED_VALUE] = PublishedProductFixtures.colorOption.values;

describe(ProductVariantChoice, () => {
  let onChooseValueMock: Mock<(optionId: string, valueId: string) => void>;
  let onChooseVariantMock: Mock<(variantId: string) => void>;

  function renderProductVariantChoice(
    areVariantsChosenByTitle: boolean,
    chosenValueIds: ChosenValueIds,
    chosenVariant: PublishedProductVariant | undefined,
  ): void {
    render(
      <ProductVariantChoice
        areVariantsChosenByTitle={areVariantsChosenByTitle}
        chosenValueIds={chosenValueIds}
        chosenVariant={chosenVariant}
        onChooseValue={onChooseValueMock}
        onChooseVariant={onChooseVariantMock}
        options={PublishedProductFixtures.any.options}
        variants={PublishedProductFixtures.anyVariants}
      />,
    );
  }

  beforeAll(() => {
    onChooseValueMock = vitest.fn();
    onChooseVariantMock = vitest.fn();
  });

  describe('having variants chosen by their options', () => {
    describe('when a value is clicked', () => {
      beforeAll(async () => {
        renderProductVariantChoice(false, {}, undefined);

        await userEvent.click(screen.getByRole('radio', { name: 'L' }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render a group per option', () => {
        expect(screen.getByRole('group', { name: 'Size' })).toBeDefined();
        expect(screen.getByRole('group', { name: 'Color' })).toBeDefined();
      });

      it('should call onChooseValue() with the option and the value', () => {
        expect(onChooseValueMock).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFixtures.sizeOption.id,
          LARGE_VALUE?.id,
        );
      });
    });

    describe.each<
      [string, ChosenValueIds, PublishedProductVariant | undefined, string]
    >([
      [
        'values that no variant has together',
        {
          [PublishedProductFixtures.colorOption.id]: RED_VALUE?.id ?? '',
          [PublishedProductFixtures.sizeOption.id]: LARGE_VALUE?.id ?? '',
        },
        undefined,
        'The store does not have this combination. Try another value.',
      ],
      [
        'the values of a variant',
        {
          [PublishedProductFixtures.colorOption.id]: RED_VALUE?.id ?? '',
          [PublishedProductFixtures.sizeOption.id]: MEDIUM_VALUE?.id ?? '',
        },
        PublishedProductFixtures.redMediumVariant,
        '',
      ],
      [
        'a value of one option',
        { [PublishedProductFixtures.colorOption.id]: RED_VALUE?.id ?? '' },
        undefined,
        '',
      ],
    ])(
      'when called with %s chosen',
      (
        _: string,
        chosenValueIdsFixture: ChosenValueIds,
        chosenVariantFixture: PublishedProductVariant | undefined,
        expectedStatus: string,
      ) => {
        beforeAll(() => {
          renderProductVariantChoice(
            false,
            chosenValueIdsFixture,
            chosenVariantFixture,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should say when the combination does not exist', () => {
          expect(screen.getByRole('status').textContent).toBe(expectedStatus);
        });

        it('should keep the size that no red variant has, marked as unavailable', () => {
          expect(
            screen.getByRole('radio', { name: 'L (unavailable)' }),
          ).toBeDefined();
        });
      },
    );
  });

  describe('having variants chosen by their title', () => {
    describe('when a title is clicked', () => {
      beforeAll(async () => {
        renderProductVariantChoice(
          true,
          {},
          PublishedProductFixtures.redMediumVariant,
        );

        await userEvent.click(
          screen.getByRole('radio', {
            name: PublishedProductFixtures.blueLargeVariant.title,
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render one group with the chosen variant checked', () => {
        expect(screen.getAllByRole('group')).toHaveLength(1);
        expect(
          screen.getByRole<HTMLInputElement>('radio', {
            name: PublishedProductFixtures.redMediumVariant.title,
          }).checked,
        ).toBe(true);
      });

      it('should call onChooseVariant() with the variant', () => {
        expect(onChooseVariantMock).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFixtures.blueLargeVariant.id,
        );
      });
    });
  });
});
