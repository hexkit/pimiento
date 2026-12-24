import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_CODES: number = 50;

export const currencyCodeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The currency code, such as `usd`. One that no currency has answers 404 `currency-not-found`.',
  in: 'path',
  name: 'currencyCode',
  required: true,
  schema: {
    type: 'string',
  },
};

export const currencyCodesParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only currencies with one of these codes, at most ${String(MAXIMUM_CODES)}. Repeat the parameter for each code: \`?codes=eur&codes=usd\`. A code that no currency has matches nothing. Leave it out to list every currency.`,
  explode: true,
  in: 'query',
  name: 'codes',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_CODES,
  ),
  style: 'form',
};
