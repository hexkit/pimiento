import { useIsHydrated } from '../../common/components/useIsHydrated.ts';
import { type ProductChoice } from '../models/ProductChoice.ts';

interface ProductChoiceGroupProps {
  choices: readonly ProductChoice[];
  chosenValue: string | undefined;
  label: string;
  name: string;
  onChoose: (value: string) => void;
}

/** Disabled until the page can follow a choice, or it would show one and keep another. */
export function ProductChoiceGroup({
  choices,
  chosenValue,
  label,
  name,
  onChoose,
}: ProductChoiceGroupProps): React.JSX.Element {
  const isHydrated: boolean = useIsHydrated();

  return (
    <fieldset className="space-y-2" disabled={!isHydrated}>
      <legend className="text-sm font-semibold wrap-anywhere text-stone-800">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice: ProductChoice): React.JSX.Element => (
          <label
            className={`max-w-full cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold wrap-anywhere ring-1 transition-colors has-checked:bg-purple-100 has-checked:text-purple-900 has-checked:ring-2 has-checked:ring-purple-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple-500 has-disabled:cursor-not-allowed has-disabled:opacity-60 ${choice.isAvailable ? 'bg-white text-ink ring-stone-300 hover:bg-stone-100' : 'bg-stone-100 text-stone-500 ring-stone-200'}`}
            key={choice.value}
          >
            <input
              checked={choice.value === chosenValue}
              className="sr-only"
              name={name}
              onChange={() => {
                onChoose(choice.value);
              }}
              type="radio"
              value={choice.value}
            />
            {choice.isAvailable ? (
              choice.label
            ) : (
              <>
                <s>{choice.label}</s>{' '}
                <span className="sr-only">(unavailable)</span>
              </>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
