import { describe, expect, it } from 'vitest';

import {
  type CreateTaxRequirement,
  type CreateTaxZone,
} from '@pimiento/backend-tax-grpc';

import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import { type SeedTaxRelation } from '../models/SeedTaxRelation.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { SPAIN_TAX_SETUP } from './spainTaxSetup.js';

const MAXIMUM_NAME_LENGTH: number = 128;

const REQUIREMENT_NAMES: readonly string[] = SPAIN_TAX_SETUP.requirements.map(
  ({ name }: CreateTaxRequirement): string => name,
);
const RULES: readonly SeedTaxRule[] = SPAIN_TAX_SETUP.taxes.flatMap(
  ({ rules }: SeedTax): readonly SeedTaxRule[] => rules,
);
const TAX_NAMES: readonly string[] = SPAIN_TAX_SETUP.taxes.map(
  ({ name }: SeedTax): string => name,
);
const ZONE_NAMES: readonly string[] = SPAIN_TAX_SETUP.zones.map(
  ({ name }: CreateTaxZone): string => name,
);

function listZoneNames(conditions: readonly SeedTaxCondition[]): string[] {
  return conditions.flatMap((condition: SeedTaxCondition): string[] =>
    'zoneName' in condition ? [condition.zoneName] : [],
  );
}

describe('the tax setup of Spain', () => {
  it.each<[string, readonly string[]]>([
    ['tax classes', SPAIN_TAX_SETUP.classNames],
    ['tax requirements', REQUIREMENT_NAMES],
    ['taxes', TAX_NAMES],
    ['tax zones', ZONE_NAMES],
  ])(
    'should have %s with distinct names',
    (_: string, names: readonly string[]) => {
      expect(new Set(names).size).toBe(names.length);
    },
  );

  it('should have names that the tax service accepts', () => {
    const names: string[] = [
      ...SPAIN_TAX_SETUP.classNames,
      ...REQUIREMENT_NAMES,
      ...RULES.map(({ name }: SeedTaxRule): string => name),
      ...TAX_NAMES,
      ...ZONE_NAMES,
    ];

    expect(
      names.filter(
        (name: string): boolean => name.length > MAXIMUM_NAME_LENGTH,
      ),
    ).toStrictEqual([]);
  });

  it('should have tax rules that name its own tax classes, all of them', () => {
    expect(
      new Set(
        RULES.flatMap(
          ({ classNames }: SeedTaxRule): readonly string[] => classNames,
        ),
      ),
    ).toStrictEqual(new Set(SPAIN_TAX_SETUP.classNames));
  });

  it('should have tax rules that name its own tax requirements, all of them', () => {
    expect(
      new Set(
        RULES.flatMap(
          ({ requirementNames }: SeedTaxRule): readonly string[] =>
            requirementNames,
        ),
      ),
    ).toStrictEqual(new Set(REQUIREMENT_NAMES));
  });

  it('should have taxes and conditions that name its own tax zones, all of them', () => {
    expect(
      new Set([
        ...SPAIN_TAX_SETUP.taxes.map(
          ({ zoneName }: SeedTax): string => zoneName,
        ),
        ...RULES.flatMap(({ conditions }: SeedTaxRule): string[] =>
          listZoneNames(conditions),
        ),
      ]),
    ).toStrictEqual(new Set(ZONE_NAMES));
  });

  it('should have taxes with relations only to earlier ones', () => {
    SPAIN_TAX_SETUP.taxes.forEach(
      ({ relations }: SeedTax, index: number): void => {
        expect(TAX_NAMES.slice(0, index)).toStrictEqual(
          expect.arrayContaining(
            relations.map(
              ({ relatedTaxName }: SeedTaxRelation): string => relatedTaxName,
            ),
          ),
        );
      },
    );
  });
});
