import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_COUNTRY_CODES: number = 50;

export const storeCountryCodesParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only these countries, as ISO 3166-1 alpha-2 codes in upper case, at most ${String(MAXIMUM_COUNTRY_CODES)}. Repeat the parameter for each code: \`?countryCodes=ES&countryCodes=PT\`. A country that the store does not serve is not in the answer.`,
  explode: true,
  in: 'query',
  name: 'countryCodes',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      pattern: '^[A-Z]{2}$',
      type: 'string',
    },
    MAXIMUM_COUNTRY_CODES,
  ),
  style: 'form',
};
