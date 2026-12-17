import { createCustomParameterDecorator } from '@inversifyjs/http-core';
import { type HonoRequest } from 'hono';

import { readBearerToken } from '../calculations/readBearerToken.js';

export function BearerToken(): ParameterDecorator {
  return createCustomParameterDecorator((request: HonoRequest): string =>
    readBearerToken(request.header('authorization')),
  );
}
