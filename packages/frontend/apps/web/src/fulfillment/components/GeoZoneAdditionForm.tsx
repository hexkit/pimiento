'use client';

import { useActionState, useId, useState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { GeoOptionSelect } from '../../common/components/GeoOptionSelect.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { countryOptions } from '../../common/data/countryOptions.ts';
import { regionOptionsByCountry } from '../../common/data/regionOptionsByCountry.ts';
import { type GeoOption } from '../../common/models/GeoOption.ts';
import { addGeoZones } from '../actions/addGeoZones.ts';
import { describeGeoZoneAdditionFailure } from '../calculations/describeGeoZoneAdditionFailure.ts';
import { geoZoneCoverageChoices } from '../data/geoZoneCoverageChoices.ts';
import { MAXIMUM_CITY_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';
import { type GeoZoneAdditionState } from '../models/GeoZoneAdditionState.ts';
import { type GeoZoneCoverage } from '../models/GeoZoneCoverage.ts';
import { type GeoZoneCoverageChoice } from '../models/GeoZoneCoverageChoice.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';

interface GeoZoneAdditionFormProps {
  serviceZonePath: ServiceZonePath;
}

const INITIAL_GEO_ZONE_ADDITION_STATE: GeoZoneAdditionState = {
  addedCount: undefined,
  failureCode: undefined,
};
const NO_REGION_OPTIONS: readonly GeoOption[] = [];
const SINGLE_AREA_COUNT: number = 1;

export function GeoZoneAdditionForm({
  serviceZonePath,
}: GeoZoneAdditionFormProps): React.JSX.Element {
  const zipsId: string = useId();
  const [countryCodes, setCountryCodes] = useState<readonly string[]>([]);
  const [coverage, setCoverage] = useState<GeoZoneCoverage>('country');
  const [provinceCodes, setProvinceCodes] = useState<readonly string[]>([]);
  const [state, formAction, isPending] = useActionState(
    async (
      previousState: GeoZoneAdditionState,
      formData: FormData,
    ): Promise<GeoZoneAdditionState> => {
      const nextState: GeoZoneAdditionState = await addGeoZones(
        previousState,
        formData,
      );

      if (nextState.addedCount !== undefined) {
        setProvinceCodes([]);
      }

      return nextState;
    },
    INITIAL_GEO_ZONE_ADDITION_STATE,
  );
  const [countryCode]: readonly string[] = countryCodes;
  const regionOptions: readonly GeoOption[] =
    countryCode === undefined
      ? NO_REGION_OPTIONS
      : (regionOptionsByCountry.get(countryCode) ?? NO_REGION_OPTIONS);
  const needsRegion: boolean = coverage !== 'country';
  const hasNoRegions: boolean =
    countryCode !== undefined && regionOptions.length === 0;

  return (
    <form action={formAction} className="space-y-4">
      <input name="storeId" type="hidden" value={serviceZonePath.storeId} />
      <input
        name="fulfillmentSetId"
        type="hidden"
        value={serviceZonePath.fulfillmentSetId}
      />
      <input
        name="serviceZoneId"
        type="hidden"
        value={serviceZonePath.serviceZoneId}
      />
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeGeoZoneAdditionFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.addedCount === undefined ? null : (
        <Alert tone="success">
          <p>
            {state.addedCount === SINGLE_AREA_COUNT
              ? 'Added 1 area.'
              : `Added ${String(state.addedCount)} areas.`}
          </p>
        </Alert>
      )}
      <GeoOptionSelect
        emptyText="No country matches that name or code."
        label="Country"
        multiple={false}
        name="countryCode"
        onChange={(codes: readonly string[]) => {
          setCountryCodes(codes);
          setProvinceCodes([]);
        }}
        options={countryOptions}
        placeholder="Search countries"
        value={countryCodes}
      />
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-semibold text-stone-800">Cover</legend>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1">
          {geoZoneCoverageChoices.map(
            (choice: GeoZoneCoverageChoice): React.JSX.Element => (
              <label
                className="cursor-pointer rounded-xl px-3 py-2 text-center text-sm font-semibold text-stone-600 transition-colors has-checked:bg-white has-checked:text-ink has-checked:shadow-sm has-checked:ring-1 has-checked:ring-stone-200 has-focus-visible:ring-4 has-focus-visible:ring-purple-200"
                key={choice.coverage}
              >
                <input
                  checked={coverage === choice.coverage}
                  className="sr-only"
                  name="coverage"
                  onChange={() => {
                    setCoverage(choice.coverage);
                    setProvinceCodes([]);
                  }}
                  type="radio"
                  value={choice.coverage}
                />
                {choice.label}
              </label>
            ),
          )}
        </div>
      </fieldset>
      {needsRegion ? (
        hasNoRegions ? (
          <Alert tone="info">
            <p>
              ISO 3166-2 lists no regions for this country, so cover the whole
              country instead.
            </p>
          </Alert>
        ) : (
          <GeoOptionSelect
            disabled={countryCode === undefined}
            emptyText="No region of this country matches that name or code."
            {...(coverage === 'province'
              ? { hint: 'Choose every region to cover, up to 50 at a time.' }
              : {})}
            label={coverage === 'province' ? 'Regions' : 'Region'}
            multiple={coverage === 'province'}
            name="provinceCode"
            onChange={setProvinceCodes}
            options={regionOptions}
            placeholder={
              countryCode === undefined
                ? 'Choose a country first'
                : 'Search regions'
            }
            value={provinceCodes}
          />
        )
      ) : null}
      {coverage === 'city' || coverage === 'zip' ? (
        <TextField
          autoComplete="off"
          label="City"
          maxLength={MAXIMUM_CITY_LENGTH}
          name="city"
          type="text"
        />
      ) : null}
      {coverage === 'zip' ? (
        <div className="space-y-1.5">
          <label
            className="block text-sm font-semibold text-stone-800"
            htmlFor={zipsId}
          >
            Postal codes
          </label>
          <textarea
            aria-describedby={`${zipsId}-hint`}
            className="block min-h-24 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-ink shadow-xs transition placeholder:text-stone-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none"
            id={zipsId}
            name="zips"
            placeholder="28013, 28014"
            required
          />
          <p className="text-xs text-stone-500" id={`${zipsId}-hint`}>
            Separate them with spaces, commas or new lines, up to 50 at a time.
          </p>
        </div>
      ) : null}
      <SubmitButton isPending={isPending} pendingLabel="Adding…">
        {coverage === 'country' ? 'Add country' : 'Add areas'}
      </SubmitButton>
    </form>
  );
}
