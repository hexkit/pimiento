import { type Prisma } from '../../../generated/prisma/client.js';

export function buildJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(
    JSON.stringify(value, (_key: string, property: unknown): unknown =>
      typeof property === 'bigint' ? property.toString() : property,
    ),
  ) as Prisma.InputJsonValue;
}
