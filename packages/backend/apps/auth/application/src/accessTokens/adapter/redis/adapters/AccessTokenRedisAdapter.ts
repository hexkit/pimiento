import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../../../redis/adapter/calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { type AccessTokenFindQuery } from '../../../application/models/AccessTokenFindQuery.js';
import { type AccessTokenRecord } from '../../../application/models/AccessTokenRecord.js';
import { AccessTokenStoreUnavailableError } from '../../../application/models/AccessTokenStoreUnavailableError.js';
import { type AccessTokenPersistenceOutputPort } from '../../../application/ports/AccessTokenPersistenceOutputPort.js';
import { AccessTokenKeysFromFindFiltersBuilder } from '../builders/AccessTokenKeysFromFindFiltersBuilder.js';
import { buildAccessTokenKey } from '../calculations/buildAccessTokenKey.js';

@injectable()
export class AccessTokenRedisAdapter implements AccessTokenPersistenceOutputPort {
  readonly #accessTokenKeysBuilder: AccessTokenKeysFromFindFiltersBuilder =
    new AccessTokenKeysFromFindFiltersBuilder();
  readonly #redisClient: RedisClientType;

  constructor(
    @inject(authRedisClientIdentifier)
    redisClient: RedisClientType,
  ) {
    this.#redisClient = redisClient;
  }

  public async findMany(
    query: AccessTokenFindQuery,
  ): Promise<AccessTokenRecord[]> {
    const keys: string[] = this.#accessTokenKeysBuilder.build(query.filters);

    if (keys.length === 0) {
      return [];
    }

    const values: (string | null)[] = await this.#call(
      this.#redisClient.mGet(keys),
    );

    return values
      .map((value: string | null): AccessTokenRecord | null =>
        value === null ? null : this.#parseRecord(value),
      )
      .filter(
        (record: AccessTokenRecord | null): record is AccessTokenRecord =>
          record !== null,
      );
  }

  public async findOne(
    query: AccessTokenFindQuery,
  ): Promise<AccessTokenRecord | null> {
    const [record]: AccessTokenRecord[] = await this.findMany(query);

    return record ?? null;
  }

  public async issue(
    tokenHash: string,
    record: AccessTokenRecord,
    expiresAt: Date,
  ): Promise<void> {
    const storedRecord: AccessTokenRecord = {
      credentialVersion: record.credentialVersion,
      userId: record.userId,
    };

    await this.#call(
      this.#redisClient.set(
        buildAccessTokenKey(tokenHash),
        JSON.stringify(storedRecord),
        {
          expiration: {
            type: 'PXAT',
            value: expiresAt.getTime(),
          },
        },
      ),
    );
  }

  public async revoke(tokenHash: string): Promise<void> {
    await this.#call(this.#redisClient.del(buildAccessTokenKey(tokenHash)));
  }

  async #call<T>(promise: Promise<T>): Promise<T> {
    try {
      return await withRedisCallTimeout(promise);
    } catch (error: unknown) {
      throw new AccessTokenStoreUnavailableError(error);
    }
  }

  #isRecord(value: unknown): value is AccessTokenRecord {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const { credentialVersion, userId }: Partial<Record<string, unknown>> =
      value as Partial<Record<string, unknown>>;

    return (
      Number.isSafeInteger(credentialVersion) && typeof userId === 'string'
    );
  }

  #parseRecord(value: string): AccessTokenRecord | null {
    let parsed: unknown;

    try {
      parsed = JSON.parse(value);
    } catch {
      return null;
    }

    if (!this.#isRecord(parsed)) {
      return null;
    }

    return {
      credentialVersion: parsed.credentialVersion,
      userId: parsed.userId,
    };
  }
}
