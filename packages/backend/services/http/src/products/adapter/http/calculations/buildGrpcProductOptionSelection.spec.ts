import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcProductOptionSelection } from './buildGrpcProductOptionSelection.js';

describe(buildGrpcProductOptionSelection, () => {
  describe('having an option of the store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcProductOptionSelection({
          optionId: 'option-id',
          valueIds: ['value-id'],
        });
      });

      it('should return an existing selection', () => {
        expect(result).toStrictEqual({
          selection: {
            $case: 'existing',
            existing: { optionId: 'option-id', valueIds: ['value-id'] },
          },
        });
      });
    });
  });

  describe('having a new option', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcProductOptionSelection({
          title: 'Fit',
          values: ['Slim', 'Loose'],
        });
      });

      it('should return an exclusive selection', () => {
        expect(result).toStrictEqual({
          selection: {
            $case: 'exclusive',
            exclusive: { title: 'Fit', values: ['Slim', 'Loose'] },
          },
        });
      });
    });
  });
});
