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
import { RevokeAccessTokenCommand } from '../models/RevokeAccessTokenCommand.js';
import { type AccessTokenPersistenceOutputPort } from '../ports/AccessTokenPersistenceOutputPort.js';
import { RevokeAccessTokenCommandHandler } from './RevokeAccessTokenCommandHandler.js';

describe(RevokeAccessTokenCommandHandler, () => {
  let accessTokenPersistenceOutputPortMock: Mocked<AccessTokenPersistenceOutputPort>;
  let revokeAccessTokenCommandHandler: RevokeAccessTokenCommandHandler;

  beforeAll(() => {
    accessTokenPersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      issue: vitest.fn(),
      revoke: vitest.fn(),
    };

    revokeAccessTokenCommandHandler = new RevokeAccessTokenCommandHandler(
      accessTokenPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a well formed token', () => {
      let commandFixture: RevokeAccessTokenCommand;

      beforeAll(() => {
        commandFixture = new RevokeAccessTokenCommand(AccessTokenFixtures.any);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenPersistenceOutputPortMock.revoke.mockResolvedValueOnce(
            undefined,
          );

          result = await revokeAccessTokenCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call accessTokenPersistenceOutputPort.revoke() with the hash', () => {
          expect(
            accessTokenPersistenceOutputPortMock.revoke,
          ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.anyHash);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and accessTokenPersistenceOutputPort.revoke() rejects', () => {
        let storeErrorFixture: AccessTokenStoreUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          storeErrorFixture = new AccessTokenStoreUnavailableError();

          accessTokenPersistenceOutputPortMock.revoke.mockRejectedValueOnce(
            storeErrorFixture,
          );

          try {
            await revokeAccessTokenCommandHandler.handle(commandFixture);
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

    describe('having a malformed token', () => {
      let commandFixture: RevokeAccessTokenCommand;

      beforeAll(() => {
        commandFixture = new RevokeAccessTokenCommand(
          AccessTokenFixtures.withMalformedToken,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await revokeAccessTokenCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call accessTokenPersistenceOutputPort.revoke()', () => {
          expect(
            accessTokenPersistenceOutputPortMock.revoke,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});
