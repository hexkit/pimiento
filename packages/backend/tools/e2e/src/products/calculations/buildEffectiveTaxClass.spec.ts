import { beforeAll, describe, expect, it } from 'vitest';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { buildEffectiveTaxClass } from './buildEffectiveTaxClass.js';

describe(buildEffectiveTaxClass, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      const worldFake: E2eWorld = {
        resources: {
          require: (kind: string, alias: string): { id: string } => ({
            id: `${kind} ${alias}`,
          }),
        },
      } as unknown as E2eWorld;

      result = buildEffectiveTaxClass(worldFake, 'Books', 'Paper');
    });

    it('should return the identifiers of the category and the tax class', () => {
      expect(result).toStrictEqual({
        productCategoryId: 'productCategory Paper',
        taxClassId: 'taxClass Books',
      });
    });
  });
});
