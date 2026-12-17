import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../../../redis/adapter/calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { type SelfServiceAttemptCount } from '../../../application/models/SelfServiceAttemptCount.js';
import { SelfServiceAttemptStoreUnavailableError } from '../../../application/models/SelfServiceAttemptStoreUnavailableError.js';
import { type SelfServiceAttemptOutputPort } from '../../../application/ports/SelfServiceAttemptOutputPort.js';

@injectable()
export class SelfServiceAttemptRedisAdapter implements SelfServiceAttemptOutputPort {
  readonly #redisClient: RedisClientType;

  constructor(
    @inject(authRedisClientIdentifier)
    redisClient: RedisClientType,
  ) {
    this.#redisClient = redisClient;
  }

  public async consume(
    key: string,
    windowMs: number,
  ): Promise<SelfServiceAttemptCount> {
    let replies: unknown[];

    try {
      replies = await withRedisCallTimeout(
        this.#redisClient
          .multi()
          .incr(key)
          .pExpire(key, windowMs, 'NX')
          .pTTL(key)
          .exec(),
      );
    } catch (error: unknown) {
      throw new SelfServiceAttemptStoreUnavailableError(error);
    }

    const [count, , remainingMs]: unknown[] = replies;

    if (typeof count !== 'number' || typeof remainingMs !== 'number') {
      throw new SelfServiceAttemptStoreUnavailableError(
        new Error('Unexpected Redis attempt count reply'),
      );
    }

    return {
      count,
      resetAt: Date.now() + remainingMs,
    };
  }
}
