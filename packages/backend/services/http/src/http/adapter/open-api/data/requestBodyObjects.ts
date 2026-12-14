import { type OpenApi3Dot1RequestBodyObject } from '@inversifyjs/open-api-types/v3Dot1';

export const idTokenCredentialsRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/IdTokenCredentials',
        },
      },
    },
    required: true,
  };

export const passwordCredentialsRequestBodyObject: OpenApi3Dot1RequestBodyObject =
  {
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/PasswordCredentials',
        },
      },
    },
    required: true,
  };
