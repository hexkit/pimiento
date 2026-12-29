import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { readTaxZoneArea } from '../calculations/readTaxZoneArea.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneAreaInputs } from './TaxZoneAreaInputs.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxZoneAreaInputs, () => {
  describe.each<[string, TaxZoneArea]>([
    ['a country', TaxZoneFixtures.anyArea],
    ['an excluded province', TaxZoneFixtures.anyExcludedArea],
    ['an exact postal code', TaxZoneFixtures.withPostalCodeExact],
    ['a postal code prefix', TaxZoneFixtures.withPostalCodePrefix],
    ['a postal code range', TaxZoneFixtures.withPostalCodeRange],
  ])('having %s', (_: string, areaFixture: TaxZoneArea) => {
    describe('when submitted', () => {
      let result: unknown;

      beforeAll(() => {
        const { container }: RenderResult = render(
          <form>
            <TaxZoneAreaInputs
              area={areaFixture}
              areaKey={0}
              areaPath="areas.0"
            />
          </form>,
        );

        result = readTaxZoneArea(readFields(container), 'areas.0');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the same area', () => {
        expect(result).toStrictEqual(areaFixture);
      });
    });
  });
});
