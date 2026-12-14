import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../../../redis/adapter/calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { type SelfServiceAttemptCount } from '../../../application/models/SelfServiceAttemptCount.js';
import { type SelfServiceAttemptOutputPort } from '../../../application/ports/SelfServiceAttemptOutputPort.js';

const MAXIMUM_IN_MEMORY_KEYS: number = 10_000;

@injectable()
export class SelfServiceAttemptRedisAdapter implements SelfServiceAttemptOutputPort {
  readonly #inMemoryCounts: Map<string, SelfServiceAttemptCount> = new Map();

  constructor(
    @inject(authRedisClientIdentifier)
    private readonly redisClient: RedisClientType,
  ) {}

  public async consume(
    key: string,
    windowMs: number,
  ): Promise<SelfServiceAttemptCount> {
    try {
      return await this.#consumeInRedis(key, windowMs);
    } catch {
      return this.#consumeInMemory(key, windowMs);
    }
  }

  #consumeInMemory(key: string, windowMs: number): SelfServiceAttemptCount {
    const now: number = Date.now();
    const current: SelfServiceAttemptCount | undefined =
      this.#inMemoryCounts.get(key);
    const next: SelfServiceAttemptCount =
      current === undefined || current.resetAt <= now
        ? { count: 1, resetAt: now + windowMs }
        : { count: current.count + 1, resetAt: current.resetAt };

    this.#inMemoryCounts.delete(key);
    this.#inMemoryCounts.set(key, next);
    this.#dropOldestKeysOverLimit();

    return next;
  }

  async #consumeInRedis(
    key: string,
    windowMs: number,
  ): Promise<SelfServiceAttemptCount> {
    const [count, , remainingMs]: unknown[] = await withRedisCallTimeout(
      this.redisClient
        .multi()
        .incr(key)
        .pExpire(key, windowMs, 'NX')
        .pTTL(key)
        .exec(),
    );

    if (typeof count !== 'number' || typeof remainingMs !== 'number') {
      throw new Error('Unexpected Redis attempt count reply');
    }

    return {
      count,
      resetAt: Date.now() + remainingMs,
    };
  }

  #dropOldestKeysOverLimit(): void {
    for (const key of this.#inMemoryCounts.keys()) {
      if (this.#inMemoryCounts.size <= MAXIMUM_IN_MEMORY_KEYS) {
        return;
      }

      this.#inMemoryCounts.delete(key);
    }
  }
}
