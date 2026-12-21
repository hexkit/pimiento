import { beforeAll, describe, expect, it } from 'vitest';

import { type OpenApi3Dot1SchemaObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from './buildOneOrManyQuerySchema.js';

describe(buildOneOrManyQuerySchema, () => {
  describe('having an item schema and a maximum', () => {
    let itemSchemaFixture: OpenApi3Dot1SchemaObject;

    beforeAll(() => {
      itemSchemaFixture = { minLength: 1, type: 'string' };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildOneOrManyQuerySchema(itemSchemaFixture, 50);
      });

      it('should accept one item or a non-empty array of unique items', () => {
        const expected: OpenApi3Dot1SchemaObject = {
          anyOf: [
            itemSchemaFixture,
            {
              items: itemSchemaFixture,
              maxItems: 50,
              minItems: 1,
              type: 'array',
              uniqueItems: true,
            },
          ],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
