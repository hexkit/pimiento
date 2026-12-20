import { type Amqp1Dot0Message } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { z } from 'zod';

import { type UsersEventBody } from '../models/UsersEventBody.js';

const usersEventBodySchema: z.ZodType<UsersEventBody> = z.strictObject({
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

export function parseUsersEventBody(
  message: Amqp1Dot0Message,
): UsersEventBody | undefined {
  if (message.body.kind !== 'data') {
    return undefined;
  }

  const text: string | undefined = decodeText(message.body.sections);

  if (text === undefined) {
    return undefined;
  }

  const result: z.ZodSafeParseResult<UsersEventBody> =
    usersEventBodySchema.safeParse(parseJson(text));

  return result.success ? result.data : undefined;
}
