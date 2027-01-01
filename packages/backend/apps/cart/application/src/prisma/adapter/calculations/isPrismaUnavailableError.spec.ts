import { beforeAll, describe, expect, it } from 'vitest';

import { Prisma } from '../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from './isPrismaUnavailableError.js';

function knownRequestError(
  code: string,
  message: string = 'Prisma request failed',
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError(message, {
    clientVersion: '7.10.1',
    code,
  });
}

describe(isPrismaUnavailableError, () => {
  describe.each<[string, unknown, boolean]>([
    [
      'an initialization error',
      new Prisma.PrismaClientInitializationError('unreachable', '7.10.1'),
      true,
    ],
    ['a P1001 error', knownRequestError('P1001'), true],
    ['a P1002 error', knownRequestError('P1002'), true],
    ['a P1008 error', knownRequestError('P1008'), true],
    ['a P1017 error', knownRequestError('P1017'), true],
    ['a P2024 error', knownRequestError('P2024'), true],
    [
      'a P2028 error of a transaction that did not start',
      knownRequestError(
        'P2028',
        'Transaction API error: Unable to start a transaction in the given time.',
      ),
      true,
    ],
    [
      'a P2028 error of a transaction that ran out of time',
      knownRequestError(
        'P2028',
        'Transaction API error: Transaction already closed: A query cannot be executed on an expired transaction.',
      ),
      true,
    ],
    [
      'a P2028 error of a closed transaction',
      knownRequestError(
        'P2028',
        'Transaction API error: Transaction already closed: A query cannot be executed on a committed transaction.',
      ),
      false,
    ],
    ['a P2003 error', knownRequestError('P2003'), false],
    ['an Error', new Error('error fixture'), false],
  ])('having %s', (_: string, errorFixture: unknown, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isPrismaUnavailableError(errorFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
