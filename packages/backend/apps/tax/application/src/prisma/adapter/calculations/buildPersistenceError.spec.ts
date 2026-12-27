import { beforeAll, describe, expect, it } from 'vitest';

import { Prisma } from '../../../generated/prisma/client.js';
import { TaxPersistenceUnavailableError } from '../../application/models/TaxPersistenceUnavailableError.js';
import { type PersistenceErrorClasses } from '../models/PersistenceErrorClasses.js';
import { buildPersistenceError } from './buildPersistenceError.js';

class ErrorMock extends Error {
  constructor(cause?: unknown) {
    super('error mock', { cause });
  }
}
class ForeignKeyErrorMock extends ErrorMock {}
class ConstraintErrorMock extends ErrorMock {}
class NotFoundErrorMock extends ErrorMock {}
class UniqueErrorMock extends ErrorMock {}

const ERROR_CLASSES_FIXTURE: PersistenceErrorClasses = {
  foreignKey: ForeignKeyErrorMock,
  foreignKeyByConstraint: { Tax_store_id_fkey: ConstraintErrorMock },
  notFound: NotFoundErrorMock,
  unique: UniqueErrorMock,
};

function buildKnownRequestError(
  code: string,
  constraint?: string,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
    clientVersion: '7.10.1',
    code,
    meta: {
      driverAdapterError: { cause: { constraint: { index: constraint } } },
    },
  });
}

describe(buildPersistenceError, () => {
  describe.each<[string, unknown, PersistenceErrorClasses, unknown]>([
    [
      'an unreachable database',
      buildKnownRequestError('P1001'),
      ERROR_CLASSES_FIXTURE,
      TaxPersistenceUnavailableError,
    ],
    [
      'a violation of a known foreign key',
      buildKnownRequestError('P2003', 'Tax_store_id_fkey'),
      ERROR_CLASSES_FIXTURE,
      ConstraintErrorMock,
    ],
    [
      'a violation of another foreign key',
      buildKnownRequestError('P2003', 'another_fkey'),
      ERROR_CLASSES_FIXTURE,
      ForeignKeyErrorMock,
    ],
    [
      'a record that is not found',
      buildKnownRequestError('P2025'),
      ERROR_CLASSES_FIXTURE,
      NotFoundErrorMock,
    ],
    [
      'a repeated value',
      buildKnownRequestError('P2002'),
      ERROR_CLASSES_FIXTURE,
      UniqueErrorMock,
    ],
    [
      'a repeated value without a class for it',
      buildKnownRequestError('P2002'),
      {},
      Prisma.PrismaClientKnownRequestError,
    ],
    [
      'another failed request',
      buildKnownRequestError('P2010'),
      ERROR_CLASSES_FIXTURE,
      Prisma.PrismaClientKnownRequestError,
    ],
    ['another error', new TypeError('error'), ERROR_CLASSES_FIXTURE, TypeError],
  ])(
    'having %s',
    (
      _: string,
      errorFixture: unknown,
      errorClassesFixture: PersistenceErrorClasses,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildPersistenceError(errorFixture, errorClassesFixture);
        });

        it('should return an error of the expected class', () => {
          expect(result).toBeInstanceOf(expected);
        });
      });
    },
  );
});
