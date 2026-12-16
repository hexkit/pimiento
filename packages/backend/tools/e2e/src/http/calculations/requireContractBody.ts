import { httpOpenApiObject } from '@pimiento/backend-http';
import addFormats from 'ajv-formats';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';

import { type ContractBodyBySchemaName } from '../models/ContractBodyBySchemaName.js';
import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';

const OPEN_API_SCHEMA_ID: string = 'openapi';

const ajv: Ajv2020 = new Ajv2020({ allErrors: true, strict: false });
const validateFunctionBySchemaName: Map<
  keyof ContractBodyBySchemaName,
  ValidateFunction
> = new Map();

addFormats(ajv);
ajv.addSchema(httpOpenApiObject, OPEN_API_SCHEMA_ID);

function describeResponse(response: RecordedHttpResponse): string {
  return `${response.operation.method} ${response.operation.path} (${response.status.toString()})`;
}

function getComponentValidateFunction(
  schemaName: keyof ContractBodyBySchemaName,
): ValidateFunction {
  const compiledValidateFunction: ValidateFunction | undefined =
    validateFunctionBySchemaName.get(schemaName);

  if (compiledValidateFunction !== undefined) {
    return compiledValidateFunction;
  }

  const validateFunction: ValidateFunction = ajv.compile({
    $ref: `${OPEN_API_SCHEMA_ID}#/components/schemas/${schemaName}`,
  });

  validateFunctionBySchemaName.set(schemaName, validateFunction);

  return validateFunction;
}

export function requireContractBody<
  TSchemaName extends keyof ContractBodyBySchemaName,
>(
  response: RecordedHttpResponse,
  schemaName: TSchemaName,
): ContractBodyBySchemaName[TSchemaName] {
  const validate: ValidateFunction = getComponentValidateFunction(schemaName);

  if (!validate(response.body)) {
    throw new Error(
      `${describeResponse(response)} answered a body that is not a ${schemaName}: ${ajv.errorsText(validate.errors)}. Body: ${JSON.stringify(response.body)}`,
    );
  }

  return response.body as ContractBodyBySchemaName[TSchemaName];
}
