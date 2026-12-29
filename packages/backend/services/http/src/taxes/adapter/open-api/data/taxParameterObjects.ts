import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_IDS: number = 50;
const MAXIMUM_NAME_LIKE_LENGTH: number = 128;
const MINIMUM_NAME_LIKE_LENGTH: number = 3;

function buildIdParameterObject(
  name: string,
  description: string,
): OpenApi3Dot1ParameterObject {
  return {
    description,
    in: 'path',
    name,
    required: true,
    schema: {
      type: 'string',
    },
  };
}

function buildIdsParameterObject(
  singular: string,
  plural: string,
): OpenApi3Dot1ParameterObject {
  return {
    description: `Only ${plural} with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no ${singular}.`,
    explode: true,
    in: 'query',
    name: 'ids',
    required: false,
    schema: buildOneOrManyQuerySchema(
      {
        minLength: 1,
        type: 'string',
      },
      MAXIMUM_IDS,
    ),
    style: 'form',
  };
}

function buildNameLikeParameterObject(
  singular: string,
  plural: string,
): OpenApi3Dot1ParameterObject {
  return {
    description: `Only ${plural} whose name contains this text, ignoring case. At least ${String(MINIMUM_NAME_LIKE_LENGTH)} characters once trimmed. Leave it out to list every ${singular} of the store.`,
    in: 'query',
    name: 'nameLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_NAME_LIKE_LENGTH,
      minLength: MINIMUM_NAME_LIKE_LENGTH,
      type: 'string',
    },
  };
}

export const taxClassIdParameterObject: OpenApi3Dot1ParameterObject =
  buildIdParameterObject(
    'taxClassId',
    'The tax class identifier. One that the store has no tax class with, or that is not a UUID, answers 404 `tax-class-not-found`.',
  );

export const taxClassIdsParameterObject: OpenApi3Dot1ParameterObject =
  buildIdsParameterObject('tax class', 'tax classes');

export const taxClassNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  buildNameLikeParameterObject('tax class', 'tax classes');

export const taxIdParameterObject: OpenApi3Dot1ParameterObject =
  buildIdParameterObject(
    'taxId',
    'The tax identifier. One that the store has no tax with, or that is not a UUID, answers 404 `tax-not-found`.',
  );

export const taxIdsParameterObject: OpenApi3Dot1ParameterObject =
  buildIdsParameterObject('tax', 'taxes');

export const taxNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  buildNameLikeParameterObject('tax', 'taxes');

export const taxRequirementIdParameterObject: OpenApi3Dot1ParameterObject =
  buildIdParameterObject(
    'taxRequirementId',
    'The tax requirement identifier. One that the store has no tax requirement with, or that is not a UUID, answers 404 `tax-requirement-not-found`.',
  );

export const taxRequirementIdsParameterObject: OpenApi3Dot1ParameterObject =
  buildIdsParameterObject('tax requirement', 'tax requirements');

export const taxRequirementNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  buildNameLikeParameterObject('tax requirement', 'tax requirements');

export const taxRuleIdParameterObject: OpenApi3Dot1ParameterObject =
  buildIdParameterObject(
    'taxRuleId',
    'The tax rule identifier. One that the tax has no tax rule with, or that is not a UUID, answers 404 `tax-rule-not-found`.',
  );

export const taxRuleIdsParameterObject: OpenApi3Dot1ParameterObject =
  buildIdsParameterObject('tax rule', 'tax rules');

export const taxZoneIdParameterObject: OpenApi3Dot1ParameterObject =
  buildIdParameterObject(
    'taxZoneId',
    'The tax zone identifier. One that the store has no tax zone with, or that is not a UUID, answers 404 `tax-zone-not-found`.',
  );

export const taxZoneIdsParameterObject: OpenApi3Dot1ParameterObject =
  buildIdsParameterObject('tax zone', 'tax zones');

export const taxZoneNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  buildNameLikeParameterObject('tax zone', 'tax zones');
