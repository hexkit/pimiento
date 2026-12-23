import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { AccessTokenStoreUnavailableError } from '../models/AccessTokenStoreUnavailableError.js';
import { IssueAccessTokenCommand } from '../models/IssueAccessTokenCommand.js';
import { type AccessTokenPersistenceOutputPort } from '../ports/AccessTokenPersistenceOutputPort.js';
import { IssueAccessTokenCommandHandler } from './IssueAccessTokenCommandHandler.js';

describe(IssueAccessTokenCommandHandler, () => {
  let accessTokenPersistenceOutputPortMock: Mocked<AccessTokenPersistenceOutputPort>;
  let issueAccessTokenCommandHandler: IssueAccessTokenCommandHandler;

  beforeAll(() => {
    accessTokenPersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      issue: vitest.fn(),
      revoke: vitest.fn(),
    };

    issueAccessTokenCommandHandler = new IssueAccessTokenCommandHandler(
      accessTokenPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    let commandFixture: IssueAccessTokenCommand;

    beforeAll(() => {
      commandFixture = new IssueAccessTokenCommand(
        AccessTokenFixtures.anyRecord.userId,
        AccessTokenFixtures.anyRecord.credentialVersion,
        AccessTokenFixtures.any,
        AccessTokenFixtures.anyExpiresAt,
      );
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenPersistenceOutputPortMock.issue.mockResolvedValueOnce(
          undefined,
        );

        result = await issueAccessTokenCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenPersistenceOutputPort.issue() with the hash and the record', () => {
        expect(
          accessTokenPersistenceOutputPortMock.issue,
        ).toHaveBeenCalledExactlyOnceWith(
          AccessTokenFixtures.anyHash,
          AccessTokenFixtures.anyRecord,
          AccessTokenFixtures.anyExpiresAt,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and accessTokenPersistenceOutputPort.issue() rejects', () => {
      let storeErrorFixture: AccessTokenStoreUnavailableError;
      let thrown: unknown;

      beforeAll(async () => {
        storeErrorFixture = new AccessTokenStoreUnavailableError();

        accessTokenPersistenceOutputPortMock.issue.mockRejectedValueOnce(
          storeErrorFixture,
        );

        try {
          await issueAccessTokenCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the store error', () => {
        expect(thrown).toBe(storeErrorFixture);
      });
    });
  });
});
