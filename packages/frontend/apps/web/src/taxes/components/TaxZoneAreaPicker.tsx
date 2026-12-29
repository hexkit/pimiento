'use client';

import {
  type TaxZoneArea,
  type TaxZoneAreaEffect,
} from '@pimiento/backend-http';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { buildFieldClassName } from '../../common/calculations/buildFieldClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { FieldPair } from '../../common/components/FieldPair.tsx';
import { GeoOptionSelect } from '../../fulfillment/components/GeoOptionSelect.tsx';
import { countryOptions } from '../../fulfillment/data/countryOptions.ts';
import { regionOptionsByCountry } from '../../fulfillment/data/regionOptionsByCountry.ts';
import { type GeoOption } from '../../fulfillment/models/GeoOption.ts';
import { buildTaxZoneAreaDraft } from '../calculations/buildTaxZoneAreaDraft.ts';
import { buildTaxZoneAreas } from '../calculations/buildTaxZoneAreas.ts';
import { taxZoneAreaEffectChoices } from '../data/taxZoneAreaEffectChoices.ts';
import { taxZonePostalCodeKindChoices } from '../data/taxZonePostalCodeKindChoices.ts';
import { type TaxZoneAreaDraft } from '../models/TaxZoneAreaDraft.ts';
import { type TaxZonePostalCodeKind } from '../models/TaxZonePostalCodeKind.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';

interface TaxZoneAreaPickerProps {
  area: TaxZoneArea | undefined;
  maximumCount: number;
  onCancel: () => void;
  onPick: (areas: readonly TaxZoneArea[]) => void;
}

interface DraftTextFieldProps {
  isMultiline?: boolean;
  label: string;
  onChange: (text: string) => void;
  placeholder: string;
  value: string;
}

const NO_REGION_OPTIONS: readonly GeoOption[] = [];

function DraftTextField({
  isMultiline = false,
  label,
  onChange,
  placeholder,
  value,
}: DraftTextFieldProps): React.JSX.Element {
  const id: string = useId();

  return (
    <div className="space-y-1.5">
      <label
        className="block text-sm font-semibold text-stone-800"
        htmlFor={id}
      >
        {label}
      </label>
      {isMultiline ? (
        <textarea
          className={buildFieldClassName()}
          id={id}
          onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => {
            onChange(event.target.value);
          }}
          placeholder={placeholder}
          value={value}
        />
      ) : (
        <input
          autoComplete="off"
          className={buildFieldClassName()}
          id={id}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            onChange(event.target.value);
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
              event.preventDefault();
            }
          }}
          placeholder={placeholder}
          type="text"
          value={value}
        />
      )}
    </div>
  );
}

export function TaxZoneAreaPicker({
  area,
  maximumCount,
  onCancel,
  onPick,
}: TaxZoneAreaPickerProps): React.JSX.Element {
  const [draft, setDraft] = useState<TaxZoneAreaDraft>(() =>
    buildTaxZoneAreaDraft(area),
  );
  const pickedAreas: TaxZoneArea[] = buildTaxZoneAreas(draft);
  const [countryCode, ...otherCountryCodes]: readonly string[] =
    draft.countryCodes;
  const regionOptions: readonly GeoOption[] =
    regionOptionsByCountry.get(countryCode ?? '') ?? NO_REGION_OPTIONS;
  const hasOneCountry: boolean =
    countryCode !== undefined && otherCountryCodes.length === 0;
  const isOverLimit: boolean = pickedAreas.length > maximumCount;

  function changeDraft(change: Partial<TaxZoneAreaDraft>): void {
    setDraft({ ...draft, ...change });
  }

  return (
    <div className="space-y-4 rounded-2xl p-4 ring-1 ring-stone-200">
      <ExplainedSelectField
        choices={taxZoneAreaEffectChoices}
        defaultValue={draft.effect}
        label="Include or exclude"
        name="pickedEffect"
        onChange={(effect: TaxZoneAreaEffect) => {
          changeDraft({ effect });
        }}
      />
      <GeoOptionSelect
        emptyText="No country matches that name or code."
        hint="Choose several to add each one as an area."
        label="Countries"
        multiple
        name="pickedCountryCode"
        onChange={(countryCodes: readonly string[]) => {
          changeDraft({ countryCodes, provinceCodes: [] });
        }}
        options={countryOptions}
        placeholder="Search countries"
        value={draft.countryCodes}
      />
      {hasOneCountry ? (
        <>
          {regionOptions.length === 0 ? null : (
            <GeoOptionSelect
              emptyText="No province of this country matches that name or code."
              hint="Choose none for the whole country, or several to add each one as an area."
              label="Provinces"
              multiple
              name="pickedProvinceCode"
              onChange={(provinceCodes: readonly string[]) => {
                changeDraft({ provinceCodes });
              }}
              options={regionOptions}
              placeholder="Search provinces"
              value={draft.provinceCodes}
            />
          )}
          <DraftTextField
            label="City (optional)"
            onChange={(city: string) => {
              changeDraft({ city });
            }}
            placeholder="Every city"
            value={draft.city}
          />
          <ExplainedSelectField
            choices={taxZonePostalCodeKindChoices}
            defaultValue={draft.postalCodeKind}
            label="Postal codes"
            name="pickedPostalCodeKind"
            onChange={(postalCodeKind: TaxZonePostalCodeKind) => {
              changeDraft({ postalCodeKind });
            }}
          />
          {draft.postalCodeKind === 'exact' ||
          draft.postalCodeKind === 'prefix' ? (
            <DraftTextField
              isMultiline
              label={
                draft.postalCodeKind === 'exact'
                  ? 'Postal codes, separated by commas or new lines'
                  : 'First characters, separated by commas or new lines'
              }
              onChange={(postalCodes: string) => {
                changeDraft({ postalCodes });
              }}
              placeholder={
                draft.postalCodeKind === 'exact' ? '35001, 35002' : '35, 38'
              }
              value={draft.postalCodes}
            />
          ) : null}
          {draft.postalCodeKind === 'range' ? (
            <FieldPair>
              <DraftTextField
                label="First postal code"
                onChange={(postalCodeFrom: string) => {
                  changeDraft({ postalCodeFrom });
                }}
                placeholder="38000"
                value={draft.postalCodeFrom}
              />
              <DraftTextField
                label="Last postal code"
                onChange={(postalCodeTo: string) => {
                  changeDraft({ postalCodeTo });
                }}
                placeholder="38999"
                value={draft.postalCodeTo}
              />
            </FieldPair>
          ) : null}
        </>
      ) : null}
      {isOverLimit ? (
        <Alert tone="error">
          <p>A tax zone has at most 500 areas.</p>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          className={`${buildButtonClassName('secondary')} disabled:cursor-not-allowed disabled:opacity-40`}
          disabled={pickedAreas.length === 0 || isOverLimit}
          onClick={() => {
            onPick(pickedAreas);
          }}
          type="button"
        >
          <Plus aria-hidden className="size-4" />
          {area === undefined
            ? pickedAreas.length > 1
              ? `Add ${String(pickedAreas.length)} areas`
              : 'Add area'
            : 'Change area'}
        </button>
        {area === undefined ? null : (
          <button
            className={buildButtonClassName('secondary')}
            onClick={() => {
              onCancel();
            }}
            type="button"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
