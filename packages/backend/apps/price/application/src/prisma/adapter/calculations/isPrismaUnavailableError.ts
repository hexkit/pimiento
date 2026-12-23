import { Prisma } from '../../../generated/prisma/client.js';

const UNAVAILABLE_ERROR_CODES: ReadonlySet<string> = new Set([
  'P1001',
  'P1002',
  'P1008',
  'P1017',
  'P2024',
]);

export function isPrismaUnavailableError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      UNAVAILABLE_ERROR_CODES.has(error.code))
  );
}
