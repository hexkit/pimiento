import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { IssuePasswordResetCommand } from '../models/IssuePasswordResetCommand.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { IssuePasswordResetCommandHandler } from './IssuePasswordResetCommandHandler.js';

const NOW: Date = new Date('2026-12-15T12:00:00.000Z');

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(IssuePasswordResetCommandHandler, () => {
  let issuePasswordResetCommandHandler: IssuePasswordResetCommandHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW });

    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      find: vitest.fn(),
      findByEmail: vitest.fn(),
      findById: vitest.fn(),
      findByOAuthIdentity: vitest.fn(),
      findPasswordCredentialByEmail: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      replaceEmailVerificationToken: vitest.fn(),
      replacePasswordResetToken: vitest.fn(),
      resetPassword: vitest.fn(),
      setPassword: vitest.fn(),
      takeOverWithOAuthIdentity: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    issuePasswordResetCommandHandler = new IssuePasswordResetCommandHandler(
      userPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having a malformed user id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          thrown = await rejectionOf(
            issuePasswordResetCommandHandler.handle(
              new IssuePasswordResetCommand(
                UserFixtures.withIdMalformed,
                UserFixtures.anyPasswordResetToken,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.replacePasswordResetToken()', () => {
          expect(
            userPersistenceOutputPortMock.replacePasswordResetToken,
          ).not.toHaveBeenCalled();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });
    });

    describe('having the id of a stored user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.replacePasswordResetToken.mockResolvedValueOnce(
            undefined,
          );

          result = await issuePasswordResetCommandHandler.handle(
            new IssuePasswordResetCommand(
              UserFixtures.any.id,
              UserFixtures.anyPasswordResetToken,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.replacePasswordResetToken() with the hash and an expiry 1 hour later', () => {
          expect(
            userPersistenceOutputPortMock.replacePasswordResetToken,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.any.id,
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordResetExpiresAt,
          );
        });

        it('should not call userPersistenceOutputPort.findById()', () => {
          expect(userPersistenceOutputPortMock.findById).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.replacePasswordResetToken() rejects with UserNotFoundError', () => {
        let errorFixture: UserNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new UserNotFoundError();
          userPersistenceOutputPortMock.replacePasswordResetToken.mockRejectedValueOnce(
            errorFixture,
          );

          thrown = await rejectionOf(
            issuePasswordResetCommandHandler.handle(
              new IssuePasswordResetCommand(
                UserFixtures.any.id,
                UserFixtures.anyPasswordResetToken,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the UserNotFoundError', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
