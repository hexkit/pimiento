import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxAttributeTest } from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { readTaxAttributeTest } from '../calculations/readTaxAttributeTest.ts';
import { TaxAttributeTestFields } from './TaxAttributeTestFields.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxAttributeTestFields, () => {
  describe.each<[string, TaxAttributeTest]>([
    ['a flag', { flag: true, type: 'flag' }],
    [
      'a number',
      { range: { from: { decimals: 0, value: 5 }, to: null }, type: 'number' },
    ],
    ['a presence', { isPresent: false, type: 'presence' }],
    ['texts', { isNegated: true, type: 'text', values: ['a ', 'b'] }],
  ])('having %s', (_: string, fixture: TaxAttributeTest) => {
    describe('when submitted unchanged', () => {
      let result: unknown;

      beforeAll(() => {
        const { container }: RenderResult = render(
          <form>
            <TaxAttributeTestFields test={fixture} testPath="test" />
          </form>,
        );

        result = readTaxAttributeTest(readFields(container), 'test');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the same value', () => {
        expect(result).toStrictEqual(fixture);
      });
    });
  });

  describe('when another type is selected', () => {
    beforeAll(async () => {
      render(
        <TaxAttributeTestFields
          test={{ flag: true, type: 'flag' }}
          testPath="test"
        />,
      );

      await userEvent.selectOptions(
        screen.getByLabelText('What about it?'),
        'text',
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should show the fields of that type', () => {
      expect(screen.queryByLabelText('Answer')).toBeNull();
      expect(screen.getByLabelText('Text 1')).toBeDefined();
    });
  });
});
