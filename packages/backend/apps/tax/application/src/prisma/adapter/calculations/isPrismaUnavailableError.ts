import { Prisma } from '../../../generated/prisma/client.js';

const TRANSACTION_ERROR_CODE: string = 'P2028';
const TRANSACTION_NOT_STARTED_MESSAGE: string = 'Unable to start a transaction';
const UNAVAILABLE_ERROR_CODES: ReadonlySet<string> = new Set([
  'P1001',
  'P1002',
  'P1008',
  'P1017',
  'P2024',
]);

/** Prisma has one code for every transaction failure, so the message decides. */
function isTransactionNotStarted({
  code,
  message,
}: Prisma.PrismaClientKnownRequestError): boolean {
  return (
    code === TRANSACTION_ERROR_CODE &&
    message.includes(TRANSACTION_NOT_STARTED_MESSAGE)
  );
}

export function isPrismaUnavailableError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      (UNAVAILABLE_ERROR_CODES.has(error.code) ||
        isTransactionNotStarted(error)))
  );
}
