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
import { EmailAlreadyVerifiedError } from '../models/EmailAlreadyVerifiedError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { IssueEmailVerificationCommandHandler } from './IssueEmailVerificationCommandHandler.js';

const NOW: Date = new Date('2026-12-14T12:00:00.000Z');

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(IssueEmailVerificationCommandHandler, () => {
  let issueEmailVerificationCommandHandler: IssueEmailVerificationCommandHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW });

    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      replaceEmailVerificationToken: vitest.fn(),
      replacePasswordResetToken: vitest.fn(),
      resetPassword: vitest.fn(),
      setPassword: vitest.fn(),
      takeOverWithOAuthIdentity: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    issueEmailVerificationCommandHandler =
      new IssueEmailVerificationCommandHandler(userPersistenceOutputPortMock);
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
            issueEmailVerificationCommandHandler.handle(
              new IssueEmailVerificationCommand(
                UserFixtures.withIdMalformed,
                UserFixtures.anyEmailVerificationToken,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.findOne()', () => {
          expect(userPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });
    });

    describe('having the id of a user that is not stored', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          thrown = await rejectionOf(
            issueEmailVerificationCommandHandler.handle(
              new IssueEmailVerificationCommand(
                UserFixtures.any.id,
                UserFixtures.anyEmailVerificationToken,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.replaceEmailVerificationToken()', () => {
          expect(
            userPersistenceOutputPortMock.replaceEmailVerificationToken,
          ).not.toHaveBeenCalled();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });
    });

    describe('having the id of a verified user', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.any,
          );

          thrown = await rejectionOf(
            issueEmailVerificationCommandHandler.handle(
              new IssueEmailVerificationCommand(
                UserFixtures.any.id,
                UserFixtures.anyEmailVerificationToken,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.replaceEmailVerificationToken()', () => {
          expect(
            userPersistenceOutputPortMock.replaceEmailVerificationToken,
          ).not.toHaveBeenCalled();
        });

        it('should throw EmailAlreadyVerifiedError', () => {
          expect(thrown).toBeInstanceOf(EmailAlreadyVerifiedError);
        });
      });
    });

    describe('having the id of an unverified user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalse,
          );
          userPersistenceOutputPortMock.replaceEmailVerificationToken.mockResolvedValueOnce(
            undefined,
          );

          result = await issueEmailVerificationCommandHandler.handle(
            new IssueEmailVerificationCommand(
              UserFixtures.any.id,
              UserFixtures.anyEmailVerificationToken,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({ filters: { ids: [UserFixtures.any.id] } }),
          );
        });

        it('should call userPersistenceOutputPort.replaceEmailVerificationToken() with the token hash and an expiry 24 hours later', () => {
          expect(
            userPersistenceOutputPortMock.replaceEmailVerificationToken,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.any.id,
            UserFixtures.anyEmailVerificationTokenHash,
            new Date('2026-12-15T12:00:00.000Z'),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});
