import { Prisma } from '../../../generated/prisma/client.js';

const TRANSACTION_ERROR_CODE: string = 'P2028';
const TIMED_OUT_TRANSACTION_MESSAGES: readonly string[] = [
  'Unable to start a transaction',
  'expired transaction',
];
const UNAVAILABLE_ERROR_CODES: ReadonlySet<string> = new Set([
  'P1001',
  'P1002',
  'P1008',
  'P1017',
  'P2024',
]);

/** Prisma has one code for every transaction failure, so the message decides. */
function isTransactionTimedOut({
  code,
  message,
}: Prisma.PrismaClientKnownRequestError): boolean {
  return (
    code === TRANSACTION_ERROR_CODE &&
    TIMED_OUT_TRANSACTION_MESSAGES.some((timedOutMessage: string): boolean =>
      message.includes(timedOutMessage),
    )
  );
}

export function isPrismaUnavailableError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      (UNAVAILABLE_ERROR_CODES.has(error.code) || isTransactionTimedOut(error)))
  );
}
