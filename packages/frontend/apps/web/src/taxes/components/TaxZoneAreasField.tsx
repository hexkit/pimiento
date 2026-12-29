'use client';

import {
  type TaxZoneArea,
  type TaxZoneAreaEffect,
} from '@pimiento/backend-http';
import { Pencil } from 'lucide-react';
import { useState } from 'react';

import { ListItemControls } from '../../common/components/ListItemControls.tsx';
import { buildTaxListItemPath } from '../calculations/buildTaxListItemPath.ts';
import { describeTaxZoneArea } from '../calculations/describeTaxZoneArea.ts';
import { MAXIMUM_TAX_ZONE_AREA_COUNT } from '../models/taxAdministrationLimits.ts';
import { TaxZoneAreaInputs } from './TaxZoneAreaInputs.tsx';
import { TaxZoneAreaPicker } from './TaxZoneAreaPicker.tsx';

interface TaxZoneAreasFieldProps {
  areas: readonly TaxZoneArea[];
}

interface KeyedArea {
  area: TaxZoneArea;
  key: number;
}

const GROUPS: readonly { effect: TaxZoneAreaEffect; label: string }[] = [
  { effect: 'include', label: 'Included' },
  { effect: 'exclude', label: 'Excluded' },
];

export function TaxZoneAreasField({
  areas,
}: TaxZoneAreasFieldProps): React.JSX.Element {
  const [keyedAreas, setKeyedAreas] = useState<readonly KeyedArea[]>(() =>
    areas.map((area: TaxZoneArea, key: number): KeyedArea => ({ area, key })),
  );
  const [nextKey, setNextKey] = useState<number>(areas.length);
  const [changedKey, setChangedKey] = useState<number | undefined>(undefined);
  const changedArea: TaxZoneArea | undefined = keyedAreas.find(
    ({ key }: KeyedArea): boolean => key === changedKey,
  )?.area;

  function pickAreas(pickedAreas: readonly TaxZoneArea[]): void {
    const newAreas: KeyedArea[] = pickedAreas.map(
      (area: TaxZoneArea, index: number): KeyedArea => ({
        area,
        key: nextKey + index,
      }),
    );

    setKeyedAreas(
      changedArea === undefined
        ? [...keyedAreas, ...newAreas]
        : keyedAreas.flatMap((keyedArea: KeyedArea): KeyedArea[] =>
            keyedArea.key === changedKey ? newAreas : [keyedArea],
          ),
    );
    setNextKey(nextKey + newAreas.length);
    setChangedKey(undefined);
  }

  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold text-stone-800">Areas</legend>
      {GROUPS.map(
        ({
          effect,
          label,
        }: {
          effect: TaxZoneAreaEffect;
          label: string;
        }): React.JSX.Element | null => {
          const group: KeyedArea[] = keyedAreas.filter(
            ({ area }: KeyedArea): boolean => area.effect === effect,
          );

          return group.length === 0 ? null : (
            <div className="space-y-2" key={effect}>
              <p className="text-sm font-medium text-stone-600">{label}</p>
              <ul
                aria-label={`${label} areas`}
                className="max-h-96 divide-y divide-stone-200 overflow-y-auto rounded-2xl bg-stone-50 px-4 ring-1 ring-stone-200"
              >
                {group.map(
                  (
                    { area, key }: KeyedArea,
                    index: number,
                  ): React.JSX.Element => {
                    const areaName: string = describeTaxZoneArea(area);

                    return (
                      <li
                        className="flex items-center justify-between gap-2 py-2"
                        key={key}
                      >
                        <TaxZoneAreaInputs
                          area={area}
                          areaKey={key}
                          areaPath={buildTaxListItemPath('areas', key)}
                        />
                        <span className="min-w-0 text-sm wrap-anywhere">
                          {areaName}
                        </span>
                        <div className="flex shrink-0 items-center">
                          <button
                            aria-label={`Change ${areaName}`}
                            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
                            onClick={() => {
                              setChangedKey(key);
                            }}
                            type="button"
                          >
                            <Pencil aria-hidden className="size-4" />
                          </button>
                          <ListItemControls
                            index={index}
                            isRemovable
                            itemName={areaName}
                            items={group}
                            onChange={(changedGroup: KeyedArea[]) => {
                              setKeyedAreas([
                                ...changedGroup,
                                ...keyedAreas.filter(
                                  (keyedArea: KeyedArea): boolean =>
                                    keyedArea.area.effect !== effect,
                                ),
                              ]);
                            }}
                          />
                        </div>
                      </li>
                    );
                  },
                )}
              </ul>
            </div>
          );
        },
      )}
      {keyedAreas.length === 0 ? (
        <p className="text-sm text-stone-600">
          No areas yet. Include at least one.
        </p>
      ) : null}
      <TaxZoneAreaPicker
        area={changedArea}
        key={`${String(changedKey ?? 'new')}-${String(nextKey)}`}
        maximumCount={
          MAXIMUM_TAX_ZONE_AREA_COUNT -
          keyedAreas.length +
          (changedArea === undefined ? 0 : 1)
        }
        onCancel={() => {
          setChangedKey(undefined);
        }}
        onPick={pickAreas}
      />
    </fieldset>
  );
}
