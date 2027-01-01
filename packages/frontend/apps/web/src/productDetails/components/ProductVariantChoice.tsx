import {
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { buildOptionChoices } from '../calculations/buildOptionChoices.ts';
import { type ChosenValueIds } from '../models/ChosenValueIds.ts';
import { ProductChoiceGroup } from './ProductChoiceGroup.tsx';

interface ProductVariantChoiceProps {
  areVariantsChosenByTitle: boolean;
  chosenValueIds: ChosenValueIds;
  chosenVariant: PublishedProductVariant | undefined;
  onChooseValue: (optionId: string, valueId: string) => void;
  onChooseVariant: (variantId: string) => void;
  options: readonly PublishedProductOption[];
  variants: readonly PublishedProductVariant[];
}

export function ProductVariantChoice({
  areVariantsChosenByTitle,
  chosenValueIds,
  chosenVariant,
  onChooseValue,
  onChooseVariant,
  options,
  variants,
}: ProductVariantChoiceProps): React.JSX.Element {
  if (areVariantsChosenByTitle) {
    return (
      <ProductChoiceGroup
        choices={variants.map(({ id, title }: PublishedProductVariant) => ({
          isAvailable: true,
          label: title,
          value: id,
        }))}
        chosenValue={chosenVariant?.id}
        label="Variant"
        name="variant"
        onChoose={onChooseVariant}
      />
    );
  }

  const isImpossible: boolean =
    chosenVariant === undefined &&
    options.every(
      ({ id }: PublishedProductOption): boolean =>
        chosenValueIds[id] !== undefined,
    );

  return (
    <div className="space-y-5">
      {options.map((option: PublishedProductOption): React.JSX.Element => (
        <ProductChoiceGroup
          choices={buildOptionChoices(option, variants, chosenValueIds)}
          chosenValue={chosenValueIds[option.id]}
          key={option.id}
          label={option.title}
          name={option.id}
          onChoose={(valueId: string): void => {
            onChooseValue(option.id, valueId);
          }}
        />
      ))}
      <p className="text-sm text-stone-600" role="status">
        {isImpossible
          ? 'The store does not have this combination. Try another value.'
          : ''}
      </p>
    </div>
  );
}
