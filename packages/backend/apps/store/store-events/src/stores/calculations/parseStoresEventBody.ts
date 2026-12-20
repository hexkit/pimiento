import { type Amqp1Dot0Message } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { z } from 'zod';

import { type StoresEventBody } from '../models/StoresEventBody.js';

const storesEventBodySchema: z.ZodType<StoresEventBody> = z.strictObject({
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

export function parseStoresEventBody(
  message: Amqp1Dot0Message,
): StoresEventBody | undefined {
  if (message.body.kind !== 'data') {
    return undefined;
  }

  const text: string | undefined = decodeText(message.body.sections);

  if (text === undefined) {
    return undefined;
  }

  const result: z.ZodSafeParseResult<StoresEventBody> =
    storesEventBodySchema.safeParse(parseJson(text));

  return result.success ? result.data : undefined;
}
