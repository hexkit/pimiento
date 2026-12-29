import { mkdir, readFile, writeFile } from 'node:fs/promises';

import { compile } from 'json-schema-to-typescript';

const COMPONENT_SCHEMA_REF_PREFIX = '#/components/schemas/';
const DEFINITION_REF_PREFIX = '#/$defs/';

const sourceUrl = new URL('../openapi/v1/openapi.json', import.meta.url);
const outputDirectoryUrl = new URL('../src/generated/v1/', import.meta.url);

const openApiObject = JSON.parse(await readFile(sourceUrl, 'utf8'));

const componentSchemasAsDefinitions = JSON.parse(
  JSON.stringify(openApiObject.components.schemas).replaceAll(
    COMPONENT_SCHEMA_REF_PREFIX,
    DEFINITION_REF_PREFIX,
  ),
);

const schemasSource = await compile(
  {
    $defs: Object.fromEntries(
      Object.entries(componentSchemasAsDefinitions).map(([name, schema]) => [
        name,
        { ...schema, title: name },
      ]),
    ),
    additionalProperties: false,
    title: 'HttpComponentSchemas',
    type: 'object',
  },
  'HttpComponentSchemas',
  {
    additionalProperties: false,
    bannerComment: '',
    format: false,
    maxItems: -1,
    unreachableDefinitions: true,
  },
);

await mkdir(outputDirectoryUrl, { recursive: true });

await writeFile(
  new URL('openApiObject.ts', outputDirectoryUrl),
  `import { type OpenApi3Dot1Object } from '@inversifyjs/open-api-types/v3Dot1';

export const openApiObject: OpenApi3Dot1Object = ${JSON.stringify(openApiObject, null, 2)};
`,
);

await writeFile(new URL('schemas.ts', outputDirectoryUrl), schemasSource);
