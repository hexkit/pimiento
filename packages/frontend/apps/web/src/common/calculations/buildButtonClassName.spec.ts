import { describe, expect, it } from 'vitest';

import { type ButtonVariant } from '../models/ButtonVariant.ts';
import { buildButtonClassName } from './buildButtonClassName.ts';

describe(buildButtonClassName, () => {
  describe.each<[ButtonVariant, string]>([
    ['primary', 'bg-pepper-600'],
    ['secondary', 'bg-white'],
  ])('having variant "%s"', (variant: ButtonVariant, variantClass: string) => {
    describe('when called', () => {
      it('should return the base and variant class names', () => {
        const result: string = buildButtonClassName(variant);

        expect(result).toContain('rounded-full');
        expect(result).toContain(variantClass);
      });
    });
  });
});
