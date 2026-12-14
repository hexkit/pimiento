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
import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { OAuthNonceStoreUnavailableError } from '../models/OAuthNonceStoreUnavailableError.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { type OAuthIdTokenOutputPort } from '../ports/OAuthIdTokenOutputPort.js';
import { type OAuthNonceOutputPort } from '../ports/OAuthNonceOutputPort.js';
import { ConsumeOAuthNonceCommandHandler } from './ConsumeOAuthNonceCommandHandler.js';

describe(ConsumeOAuthNonceCommandHandler, () => {
  let consumeOAuthNonceCommandHandler: ConsumeOAuthNonceCommandHandler;
  let oauthIdTokenOutputPortMock: Mocked<OAuthIdTokenOutputPort>;
  let oauthNonceOutputPortMock: Mocked<OAuthNonceOutputPort>;

  beforeAll(() => {
    oauthIdTokenOutputPortMock = {
      verify: vitest.fn(),
    };
    oauthNonceOutputPortMock = {
      consume: vitest.fn(),
    };

    consumeOAuthNonceCommandHandler = new ConsumeOAuthNonceCommandHandler(
      oauthIdTokenOutputPortMock,
      oauthNonceOutputPortMock,
    );
  });

  describe('.handle', () => {
    let commandFixture: ConsumeOAuthNonceCommand;

    beforeAll(() => {
      commandFixture = new ConsumeOAuthNonceCommand(
        UserFixtures.anyIdToken,
        UserFixtures.anyNonce,
      );
    });

    describe('when called, and the nonce is used for the first time', () => {
      let result: unknown;

      beforeAll(async () => {
        oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
          UserFixtures.anyIdTokenClaims,
        );
        oauthNonceOutputPortMock.consume.mockResolvedValueOnce(true);

        result = await consumeOAuthNonceCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call oauthIdTokenOutputPort.verify()', () => {
        expect(
          oauthIdTokenOutputPortMock.verify,
        ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyIdToken);
      });

      it('should call oauthNonceOutputPort.consume()', () => {
        expect(
          oauthNonceOutputPortMock.consume,
        ).toHaveBeenCalledExactlyOnceWith(
          UserFixtures.anyIssuer,
          UserFixtures.anyNonce,
          UserFixtures.anyExpiresAt,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the nonce was already used', () => {
      let thrown: unknown;

      beforeAll(async () => {
        oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
          UserFixtures.anyIdTokenClaims,
        );
        oauthNonceOutputPortMock.consume.mockResolvedValueOnce(false);

        try {
          await consumeOAuthNonceCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw OAuthProviderError', () => {
        expect(thrown).toBeInstanceOf(OAuthProviderError);
      });
    });

    describe('when called, and the token has no nonce', () => {
      let thrown: unknown;

      beforeAll(async () => {
        oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce({
          ...UserFixtures.anyIdTokenClaims,
          nonce: undefined,
        });

        try {
          await consumeOAuthNonceCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw OAuthProviderError', () => {
        expect(thrown).toBeInstanceOf(OAuthProviderError);
      });

      it('should not call oauthNonceOutputPort.consume()', () => {
        expect(oauthNonceOutputPortMock.consume).not.toHaveBeenCalled();
      });
    });

    describe('when called, and the token has another nonce', () => {
      let thrown: unknown;

      beforeAll(async () => {
        oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce({
          ...UserFixtures.anyIdTokenClaims,
          nonce: UserFixtures.withNonceOther,
        });

        try {
          await consumeOAuthNonceCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw OAuthProviderError', () => {
        expect(thrown).toBeInstanceOf(OAuthProviderError);
      });

      it('should not call oauthNonceOutputPort.consume()', () => {
        expect(oauthNonceOutputPortMock.consume).not.toHaveBeenCalled();
      });
    });

    describe('when called, and oauthIdTokenOutputPort.verify() rejects', () => {
      let providerErrorFixture: OAuthProviderError;
      let thrown: unknown;

      beforeAll(async () => {
        providerErrorFixture = new OAuthProviderError('invalid signature');

        oauthIdTokenOutputPortMock.verify.mockRejectedValueOnce(
          providerErrorFixture,
        );

        try {
          await consumeOAuthNonceCommandHandler.handle(commandFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the provider error', () => {
        expect(thrown).toBe(providerErrorFixture);
      });

      it('should not call oauthNonceOutputPort.consume()', () => {
        expect(oauthNonceOutputPortMock.consume).not.toHaveBeenCalled();
      });
    });

    describe('when called, and oauthNonceOutputPort.consume() rejects', () => {
      let storeErrorFixture: OAuthNonceStoreUnavailableError;
      let thrown: unknown;

      beforeAll(async () => {
        storeErrorFixture = new OAuthNonceStoreUnavailableError();

        oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
          UserFixtures.anyIdTokenClaims,
        );
        oauthNonceOutputPortMock.consume.mockRejectedValueOnce(
          storeErrorFixture,
        );

        try {
          await consumeOAuthNonceCommandHandler.handle(commandFixture);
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
