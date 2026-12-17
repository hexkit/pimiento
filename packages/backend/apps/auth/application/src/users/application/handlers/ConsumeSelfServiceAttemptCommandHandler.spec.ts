import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { createHash } from 'node:crypto';

import { EnvironmentFixtures } from '../../../env/application/fixtures/EnvironmentFixtures.js';
import { type EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { TooManyAttemptsError } from '../models/TooManyAttemptsError.js';
import { type SelfServiceAttemptOutputPort } from '../ports/SelfServiceAttemptOutputPort.js';
import { ConsumeSelfServiceAttemptCommandHandler } from './ConsumeSelfServiceAttemptCommandHandler.js';

const FIFTEEN_MINUTES_MS: number = 900_000;
const NOW_MS: number = 1_800_000_000_000;

function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

describe(ConsumeSelfServiceAttemptCommandHandler, () => {
  let consumeSelfServiceAttemptCommandHandler: ConsumeSelfServiceAttemptCommandHandler;
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;
  let selfServiceAttemptOutputPortMock: Mocked<SelfServiceAttemptOutputPort>;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MS });

    environmentServiceMock = {
      get: vitest.fn(),
    };
    selfServiceAttemptOutputPortMock = {
      consume: vitest.fn(),
    };

    consumeSelfServiceAttemptCommandHandler =
      new ConsumeSelfServiceAttemptCommandHandler(
        environmentServiceMock as unknown as EnvironmentService,
        selfServiceAttemptOutputPortMock,
      );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having a password sign-in by email command', () => {
      let commandFixture: ConsumeSelfServiceAttemptCommand;

      beforeAll(() => {
        commandFixture = new ConsumeSelfServiceAttemptCommand(
          SelfServiceAttemptAction.passwordSignInByEmail,
          'JSmith@Example.com',
        );
      });

      describe('when called, and no limit is configured for the action', () => {
        let result: unknown;

        beforeAll(async () => {
          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.any,
          );

          result =
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call environmentService.get()', () => {
          expect(environmentServiceMock.get).toHaveBeenCalledExactlyOnceWith();
        });

        it('should not call selfServiceAttemptOutputPort.consume()', () => {
          expect(
            selfServiceAttemptOutputPortMock.consume,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the count is at the limit', () => {
        let result: unknown;

        beforeAll(async () => {
          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockResolvedValueOnce({
            count: 12,
            resetAt: NOW_MS + 60_000,
          });

          result =
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call selfServiceAttemptOutputPort.consume() with a hashed key', () => {
          expect(
            selfServiceAttemptOutputPortMock.consume,
          ).toHaveBeenCalledExactlyOnceWith(
            `auth:attempt:passwordSignInByEmail:${sha256Hex('jsmith@example.com')}`,
            FIFTEEN_MINUTES_MS,
          );
        });

        it('should not put the email in the key', () => {
          expect(
            selfServiceAttemptOutputPortMock.consume.mock.calls[0]?.[0],
          ).not.toContain('example.com');
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the count is over the limit', () => {
        let thrown: unknown;

        beforeAll(async () => {
          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockResolvedValueOnce({
            count: 13,
            resetAt: NOW_MS + 90_200,
          });

          try {
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw TooManyAttemptsError with the seconds rounded up', () => {
          expect(thrown).toBeInstanceOf(TooManyAttemptsError);
          expect(thrown).toHaveProperty('retryAfterSeconds', 91);
        });
      });

      describe('when called, and selfServiceAttemptOutputPort.consume() rejects', () => {
        let portErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          portErrorFixture = new Error('consume rejected');

          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockRejectedValueOnce(
            portErrorFixture,
          );

          try {
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the port error', () => {
          expect(thrown).toBe(portErrorFixture);
        });
      });
    });

    describe('having a sign-in by client address command', () => {
      let commandFixture: ConsumeSelfServiceAttemptCommand;

      beforeAll(() => {
        commandFixture = new ConsumeSelfServiceAttemptCommand(
          SelfServiceAttemptAction.signInByClientAddress,
          '203.0.113.7',
        );
      });

      describe('when called, and the count is at the limit', () => {
        let result: unknown;

        beforeAll(async () => {
          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockResolvedValueOnce({
            count: 50,
            resetAt: NOW_MS + 60_000,
          });

          result =
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call selfServiceAttemptOutputPort.consume() with a fifteen-minute window', () => {
          expect(
            selfServiceAttemptOutputPortMock.consume,
          ).toHaveBeenCalledExactlyOnceWith(
            `auth:attempt:signInByClientAddress:${sha256Hex('203.0.113.7')}`,
            FIFTEEN_MINUTES_MS,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the count is over the limit with a reset time already past', () => {
        let thrown: unknown;

        beforeAll(async () => {
          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockResolvedValueOnce({
            count: 51,
            resetAt: NOW_MS - 1_000,
          });

          try {
            await consumeSelfServiceAttemptCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw TooManyAttemptsError asking to retry after one second', () => {
          expect(thrown).toBeInstanceOf(TooManyAttemptsError);
          expect(thrown).toHaveProperty('retryAfterSeconds', 1);
        });
      });
    });

    describe('having a sign-up by client address command', () => {
      describe('when called', () => {
        let commandFixture: ConsumeSelfServiceAttemptCommand;

        beforeAll(async () => {
          commandFixture = new ConsumeSelfServiceAttemptCommand(
            SelfServiceAttemptAction.signUpByClientAddress,
            '::ffff:203.0.113.7',
          );

          environmentServiceMock.get.mockReturnValueOnce(
            EnvironmentFixtures.withSelfServiceAttemptLimits,
          );
          selfServiceAttemptOutputPortMock.consume.mockResolvedValueOnce({
            count: 1,
            resetAt: NOW_MS + 3_600_000,
          });

          await consumeSelfServiceAttemptCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call selfServiceAttemptOutputPort.consume() with the IPv4 address hashed', () => {
          expect(
            selfServiceAttemptOutputPortMock.consume,
          ).toHaveBeenCalledExactlyOnceWith(
            `auth:attempt:signUpByClientAddress:${sha256Hex('203.0.113.7')}`,
            3_600_000,
          );
        });
      });
    });
  });
});
