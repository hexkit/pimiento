import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../../../redis/adapter/calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { OAuthNonceStoreUnavailableError } from '../../../application/models/OAuthNonceStoreUnavailableError.js';
import { type OAuthNonceOutputPort } from '../../../application/ports/OAuthNonceOutputPort.js';

const CLOCK_TOLERANCE_SECONDS: number = 60;
const KEY_PREFIX: string = 'auth:oauth:nonce:';
const MS_PER_SECOND: number = 1000;
const SET_ACCEPTED_REPLY: string = 'OK';

@injectable()
export class OAuthNonceRedisAdapter implements OAuthNonceOutputPort {
  readonly #redisClient: RedisClientType;

  constructor(
    @inject(authRedisClientIdentifier)
    redisClient: RedisClientType,
  ) {
    this.#redisClient = redisClient;
  }

  public async consume(
    issuer: string,
    nonce: string,
    expiresAt: number,
  ): Promise<boolean> {
    try {
      const reply: string | null = await withRedisCallTimeout(
        this.#redisClient.set(`${KEY_PREFIX}${issuer}:${nonce}`, '1', {
          condition: 'NX',
          expiration: {
            type: 'PXAT',
            value:
              Math.ceil(expiresAt + CLOCK_TOLERANCE_SECONDS) * MS_PER_SECOND,
          },
        }),
      );

      return reply === SET_ACCEPTED_REPLY;
    } catch (error: unknown) {
      throw new OAuthNonceStoreUnavailableError(error);
    }
  }
}
