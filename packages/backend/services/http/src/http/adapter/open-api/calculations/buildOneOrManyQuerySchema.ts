import { type OpenApi3Dot1SchemaObject } from '@inversifyjs/open-api-types/v3Dot1';

export function buildOneOrManyQuerySchema(
  itemSchema: OpenApi3Dot1SchemaObject,
  maxItems: number,
): OpenApi3Dot1SchemaObject {
  return {
    anyOf: [
      itemSchema,
      {
        items: itemSchema,
        maxItems,
        minItems: 1,
        type: 'array',
        uniqueItems: true,
      },
    ],
  };
}
