import { createCustomParameterDecorator } from '@inversifyjs/http-core';
import { type Context, type HonoRequest } from 'hono';

export function ClientAddress(): ParameterDecorator {
  return createCustomParameterDecorator(
    (_request: HonoRequest, context: Context): string =>
      context.get('clientAddress'),
  );
}
