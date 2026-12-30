import { type Amqp1Dot0Message } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { z } from 'zod';

import { type ProductsEventBody } from '../models/ProductsEventBody.js';

const productsEventBodySchema: z.ZodType<ProductsEventBody> = z.strictObject({
  ids: z.array(z.string()),
});

const textDecoder: TextDecoder = new TextDecoder('utf-8', { fatal: true });

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function decodeText(sections: readonly Uint8Array[]): string | undefined {
  try {
    return textDecoder.decode(Buffer.concat(sections));
  } catch {
    return undefined;
  }
}

export function parseProductsEventBody(
  message: Amqp1Dot0Message,
): ProductsEventBody | undefined {
  if (message.body.kind !== 'data') {
    return undefined;
  }

  const text: string | undefined = decodeText(message.body.sections);

  if (text === undefined) {
    return undefined;
  }

  const result: z.ZodSafeParseResult<ProductsEventBody> =
    productsEventBodySchema.safeParse(parseJson(text));

  return result.success ? result.data : undefined;
}
