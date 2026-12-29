import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxNumberRange } from '@pimiento/backend-http';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { readTaxNumberRange } from '../calculations/readTaxNumberRange.ts';
import { TaxNumberRangeFields } from './TaxNumberRangeFields.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxNumberRangeFields, () => {
  describe.each<[string, TaxNumberRange]>([
    [
      'both ends',
      { from: { decimals: 1, value: 50 }, to: { decimals: 0, value: 8 } },
    ],
    ['no start', { from: null, to: { decimals: 0, value: 8 } }],
    ['no end', { from: { decimals: 0, value: 5 }, to: null }],
  ])('having %s', (_: string, fixture: TaxNumberRange) => {
    describe('when submitted unchanged', () => {
      let result: unknown;

      beforeAll(() => {
        const { container }: RenderResult = render(
          <form>
            <TaxNumberRangeFields path="range" range={fixture} />
          </form>,
        );

        result = readTaxNumberRange(readFields(container), 'range');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the same value', () => {
        expect(result).toStrictEqual(fixture);
      });
    });
  });
});
