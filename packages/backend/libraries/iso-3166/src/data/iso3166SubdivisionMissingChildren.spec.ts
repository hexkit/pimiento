import { beforeAll, describe, expect, it } from 'vitest';

import { ISO_3166_2_CODES } from './iso3166SubdivisionCodes.js';
import { ISO_3166_2_MISSING_CHILDREN } from './iso3166SubdivisionMissingChildren.js';

describe('iso3166SubdivisionMissingChildren', () => {
  describe.each<[string, Readonly<Record<string, readonly string[]>>]>(
    Object.entries(ISO_3166_2_MISSING_CHILDREN),
  )('having the country %s', (countryCode: string, childrenByParent) => {
    let children: string[];
    let codes: string[];

    beforeAll(() => {
      children = Object.values(childrenByParent).flat();
      codes = [...Object.keys(childrenByParent), ...children].map(
        (code: string): string => `${countryCode}-${code}`,
      );
    });

    it('should have only assigned codes', () => {
      expect(
        codes.filter((code: string): boolean => !ISO_3166_2_CODES.has(code)),
      ).toStrictEqual([]);
    });

    it('should place each subdivision in one parent', () => {
      expect(new Set(children).size).toBe(children.length);
    });
  });
});
