import { Prisma } from '../../../generated/prisma/client.js';
import { TaxPersistenceUnavailableError } from '../../application/models/TaxPersistenceUnavailableError.js';
import { type PersistenceErrorClass } from '../models/PersistenceErrorClass.js';
import { type PersistenceErrorClasses } from '../models/PersistenceErrorClasses.js';
import { getViolatedConstraint } from './getViolatedConstraint.js';
import { isPrismaUnavailableError } from './isPrismaUnavailableError.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNIQUE_ERROR_CODE: string = 'P2002';

function findErrorClass(
  error: Prisma.PrismaClientKnownRequestError,
  errorClasses: PersistenceErrorClasses,
): PersistenceErrorClass | undefined {
  switch (error.code) {
    case FOREIGN_KEY_ERROR_CODE:
      return (
        errorClasses.foreignKeyByConstraint?.[
          String(getViolatedConstraint(error))
        ] ?? errorClasses.foreignKey
      );
    case NOT_FOUND_ERROR_CODE:
      return errorClasses.notFound;
    case UNIQUE_ERROR_CODE:
      return errorClasses.unique;
    default:
      return undefined;
  }
}

export function buildPersistenceError(
  error: unknown,
  errorClasses: PersistenceErrorClasses,
): unknown {
  if (isPrismaUnavailableError(error)) {
    return new TaxPersistenceUnavailableError(error);
  }

  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return error;
  }

  const errorClass: PersistenceErrorClass | undefined = findErrorClass(
    error,
    errorClasses,
  );

  return errorClass === undefined ? error : new errorClass(error);
}
