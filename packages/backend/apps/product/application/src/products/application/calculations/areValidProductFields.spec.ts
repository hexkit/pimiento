import { beforeAll, describe, expect, it } from 'vitest';

import { CreateProductCommandFixtures } from '../fixtures/CreateProductCommandFixtures.js';
import { UpdateProductCommandFixtures } from '../fixtures/UpdateProductCommandFixtures.js';
import { type ProductFields } from '../models/ProductFields.js';
import { areValidProductFields } from './areValidProductFields.js';

describe(areValidProductFields, () => {
  describe.each<[string, ProductFields, boolean]>([
    ['every field', CreateProductCommandFixtures.any, true],
    [
      'required fields only',
      CreateProductCommandFixtures.withRequiredFieldsOnly,
      true,
    ],
    ['no fields', UpdateProductCommandFixtures.withNoChanges, true],
    [
      'an invalid attribute',
      { ...CreateProductCommandFixtures.any, weight: -1 },
      false,
    ],
    [
      'repeated categories',
      { ...CreateProductCommandFixtures.any, categoryIds: ['a', 'a'] },
      false,
    ],
    [
      'an empty description',
      { ...CreateProductCommandFixtures.any, description: '' },
      false,
    ],
    [
      'an invalid handle',
      { ...CreateProductCommandFixtures.any, handle: 'Linen shirt' },
      false,
    ],
    [
      'repeated image URLs',
      {
        ...CreateProductCommandFixtures.any,
        images: [
          { id: 'a', url: 'https://a.example' },
          { id: 'b', url: 'https://a.example' },
        ],
      },
      false,
    ],
    [
      'an image without an HTTP URL',
      {
        ...CreateProductCommandFixtures.any,
        images: [{ id: 'a', url: 'a.png' }],
      },
      false,
    ],
    [
      '51 images',
      {
        ...CreateProductCommandFixtures.any,
        images: Array.from(
          { length: 51 },
          (_value: unknown, index: number) => ({
            id: String(index),
            url: `https://a.example/${String(index)}`,
          }),
        ),
      },
      false,
    ],
    [
      'a repeated option',
      {
        ...CreateProductCommandFixtures.any,
        options: [
          { kind: 'existing', optionId: 'a', valueIds: ['b'] },
          { kind: 'existing', optionId: 'A', valueIds: ['c'] },
        ],
      },
      false,
    ],
    [
      'an option without values',
      {
        ...CreateProductCommandFixtures.any,
        options: [{ kind: 'existing', optionId: 'a', valueIds: [] }],
      },
      false,
    ],
    [
      '26 options',
      {
        ...CreateProductCommandFixtures.any,
        options: Array.from(
          { length: 26 },
          (_value: unknown, index: number) => ({
            kind: 'existing' as const,
            optionId: String(index),
            valueIds: ['b'],
          }),
        ),
      },
      false,
    ],
    [
      'an empty subtitle',
      { ...CreateProductCommandFixtures.any, subtitle: '' },
      false,
    ],
    [
      'repeated tags',
      { ...CreateProductCommandFixtures.any, tagIds: ['a', 'a'] },
      false,
    ],
    [
      'an invalid thumbnail',
      { ...CreateProductCommandFixtures.any, thumbnail: 'a.png' },
      false,
    ],
    [
      'an empty title',
      { ...CreateProductCommandFixtures.any, title: '' },
      false,
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: ProductFields, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidProductFields(fieldsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
