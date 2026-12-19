import { beforeAll, describe, expect, it } from 'vitest';

import {
  Amqp1Dot0SendError,
  type Amqp1Dot0SendFailure,
  type Amqp1Dot0SendFailureReason,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import { sendFailureLogMessage } from './sendFailureLogMessage.js';

const ADDRESS_FIXTURE: string = '/exchanges/users.created';
const BODY_VALUE_FIXTURE: string = 'c0ffee00-body-value';

class MessageFixture {
  constructor(public readonly ids: readonly string[]) {}
}

function buildFailure(
  reason: Amqp1Dot0SendFailureReason,
  attempts: number,
  inDoubt: boolean,
): Amqp1Dot0SendFailure {
  return {
    error: new Amqp1Dot0SendError('send failed', {
      attempts,
      inDoubt,
      params: {
        address: ADDRESS_FIXTURE,
        connectionIdentifier: Symbol(),
      },
      reason,
    }),
    message: new MessageFixture([BODY_VALUE_FIXTURE]),
  };
}

describe(sendFailureLogMessage, () => {
  describe.each<[string, Amqp1Dot0SendFailure, string]>([
    [
      'a disconnected failure not in doubt after 10 attempts',
      buildFailure('disconnected', 10, false),
      'AMQP send of MessageFixture to /exchanges/users.created given up: reason disconnected, attempts 10, in doubt false',
    ],
    [
      'a timeout failure in doubt',
      buildFailure('timeout', 1, true),
      'AMQP send of MessageFixture to /exchanges/users.created given up: reason timeout, attempts 1, in doubt true',
    ],
    [
      'a closed failure',
      buildFailure('closed', 3, false),
      'AMQP send of MessageFixture to /exchanges/users.created given up: reason closed, attempts 3, in doubt false',
    ],
  ])(
    'having %s',
    (_: string, failureFixture: Amqp1Dot0SendFailure, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sendFailureLogMessage(failureFixture);
        });

        it('should return the log message', () => {
          expect(result).toBe(expected);
        });

        it('should not contain the message body', () => {
          expect(result).not.toContain(BODY_VALUE_FIXTURE);
        });
      });
    },
  );
});
