'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';

import { filterGeoOptions } from '../calculations/filterGeoOptions.ts';
import { type GeoOption } from '../models/GeoOption.ts';

interface GeoOptionSelectProps {
  disabled?: boolean;
  emptyText: string;
  hint?: string;
  label: string;
  multiple: boolean;
  name: string;
  onChange: (codes: readonly string[]) => void;
  options: readonly GeoOption[];
  placeholder: string;
  value: readonly string[];
}

const FIRST_INDEX: number = 0;
const MAXIMUM_VISIBLE_OPTIONS: number = 100;

export function GeoOptionSelect({
  disabled = false,
  emptyText,
  hint,
  label,
  multiple,
  name,
  onChange,
  options,
  placeholder,
  value,
}: GeoOptionSelectProps): React.JSX.Element {
  const inputId: string = useId();
  const hintId: string = `${inputId}-hint`;
  const listId: string = `${inputId}-options`;
  const [text, setText] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(FIRST_INDEX);
  const selectedOptions: GeoOption[] = useMemo(
    (): GeoOption[] =>
      options.filter((option: GeoOption): boolean =>
        value.includes(option.code),
      ),
    [options, value],
  );
  const matchingOptions: GeoOption[] = useMemo(
    (): GeoOption[] =>
      filterGeoOptions(options, isEditing ? text : '').slice(
        FIRST_INDEX,
        MAXIMUM_VISIBLE_OPTIONS,
      ),
    [isEditing, options, text],
  );
  const activeOption: GeoOption | undefined = isEditing
    ? matchingOptions[activeIndex]
    : undefined;
  const inputText: string =
    isEditing || multiple ? text : (selectedOptions[FIRST_INDEX]?.label ?? '');

  function close(): void {
    setIsEditing(false);
    setText('');
    setActiveIndex(FIRST_INDEX);
  }

  function choose(option: GeoOption): void {
    if (!multiple) {
      onChange([option.code]);
      close();

      return;
    }

    onChange(
      value.includes(option.code)
        ? value.filter((code: string): boolean => code !== option.code)
        : [...value, option.code],
    );
    setText('');
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setIsEditing(true);
        setActiveIndex(Math.min(activeIndex + 1, matchingOptions.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(Math.max(activeIndex - 1, FIRST_INDEX));
        break;
      case 'Enter':
        if (activeOption !== undefined) {
          event.preventDefault();
          choose(activeOption);
        }
        break;
      case 'Escape':
        close();
        break;
    }
  }

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={inputId}
      >
        {label}
      </label>
      {multiple && selectedOptions.length > 0 ? (
        <ul
          aria-label={`Chosen ${label.toLowerCase()}`}
          className="flex flex-wrap gap-1.5"
        >
          {selectedOptions.map((option: GeoOption): React.JSX.Element => (
            <li
              className="inline-flex items-center gap-1 rounded-full bg-purple-100 py-1 pr-1 pl-3 text-xs font-semibold text-purple-900"
              key={option.code}
            >
              {option.label}
              <button
                aria-label={`Remove ${option.label}`}
                className="rounded-full p-0.5 hover:bg-purple-200"
                onClick={() => {
                  choose(option);
                }}
                type="button"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="relative">
        <input
          aria-activedescendant={
            activeOption === undefined
              ? undefined
              : `${listId}-${activeOption.code}`
          }
          aria-autocomplete="list"
          aria-controls={listId}
          aria-describedby={hint === undefined ? undefined : hintId}
          aria-expanded={isEditing}
          autoComplete="off"
          className="block w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-10 pl-4 text-ink shadow-xs transition placeholder:text-stone-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none disabled:cursor-not-allowed disabled:bg-stone-100"
          disabled={disabled}
          id={inputId}
          onBlur={close}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            setIsEditing(true);
            setText(event.target.value);
            setActiveIndex(FIRST_INDEX);
          }}
          onFocus={() => {
            setIsEditing(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          type="text"
          value={inputText}
        />
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone-500"
        />
        {isEditing ? (
          <ul
            aria-label={label}
            aria-multiselectable={multiple}
            className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-xl bg-white p-1 shadow-lg ring-1 ring-stone-200"
            id={listId}
            role="listbox"
          >
            {matchingOptions.length === 0 ? (
              <li
                className="px-3 py-2 text-sm text-stone-500"
                role="presentation"
              >
                {emptyText}
              </li>
            ) : (
              matchingOptions.map(
                (option: GeoOption, index: number): React.JSX.Element => {
                  const isSelected: boolean = value.includes(option.code);

                  return (
                    <li
                      aria-selected={isSelected}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${index === activeIndex ? 'bg-purple-50 text-purple-900' : 'text-ink'}`}
                      id={`${listId}-${option.code}`}
                      key={option.code}
                      onMouseDown={(event: React.MouseEvent<HTMLLIElement>) => {
                        event.preventDefault();
                        choose(option);
                      }}
                      onMouseEnter={() => {
                        setActiveIndex(index);
                      }}
                      role="option"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium">
                          {option.label}
                        </span>
                        <span className="block text-xs text-stone-500">
                          {option.hint}
                        </span>
                      </span>
                      {isSelected ? (
                        <Check
                          aria-hidden
                          className="size-4 shrink-0 text-purple-700"
                        />
                      ) : null}
                    </li>
                  );
                },
              )
            )}
          </ul>
        ) : null}
      </div>
      {hint === undefined ? null : (
        <p className="text-xs text-stone-500" id={hintId}>
          {hint}
        </p>
      )}
      {value.map((code: string): React.JSX.Element => (
        <input key={code} name={name} type="hidden" value={code} />
      ))}
    </div>
  );
}
