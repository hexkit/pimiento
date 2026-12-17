import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../../../redis/adapter/calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { OAuthKeySetRefreshStoreUnavailableError } from '../../../application/models/OAuthKeySetRefreshStoreUnavailableError.js';
import { isOAuthProviderKeys } from '../../oauth/calculations/isOAuthProviderKeys.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';

const KEY_SET_EXPIRY_SECONDS: number = 3600;
const KEY_SET_KEY_PREFIX: string = 'auth:oauth:jwks:';
const KEY_SET_REFRESH_INTERVAL_MS: number = 30_000;
const KEY_SET_REFRESH_KEY_PREFIX: string = 'auth:oauth:jwks-refresh:';
const SET_ACCEPTED_REPLY: string = 'OK';
const METADATA_EXPIRY_SECONDS: number = 86400;
const METADATA_KEY_PREFIX: string = 'auth:oauth:metadata:';

@injectable()
export class OAuthProviderRedisCache {
  readonly #redisClient: RedisClientType;

  constructor(
    @inject(authRedisClientIdentifier)
    redisClient: RedisClientType,
  ) {
    this.#redisClient = redisClient;
  }

  public async claimKeySetRefresh(jwksUri: string): Promise<boolean> {
    try {
      const reply: string | null = await withRedisCallTimeout(
        this.#redisClient.set(`${KEY_SET_REFRESH_KEY_PREFIX}${jwksUri}`, '1', {
          condition: 'NX',
          expiration: {
            type: 'PX',
            value: KEY_SET_REFRESH_INTERVAL_MS,
          },
        }),
      );

      return reply === SET_ACCEPTED_REPLY;
    } catch (error: unknown) {
      throw new OAuthKeySetRefreshStoreUnavailableError(error);
    }
  }

  public async getKeySet(
    jwksUri: string,
  ): Promise<OAuthProviderKeySet | undefined> {
    const value: unknown = await this.#read(`${KEY_SET_KEY_PREFIX}${jwksUri}`);

    if (typeof value !== 'object' || value === null) {
      return undefined;
    }

    const { fetchedAt, keys }: { fetchedAt?: unknown; keys?: unknown } =
      value as { fetchedAt?: unknown; keys?: unknown };

    if (typeof fetchedAt !== 'number' || !isOAuthProviderKeys(keys)) {
      return undefined;
    }

    return {
      fetchedAt,
      keys,
    };
  }

  public async getMetadata(
    issuer: string,
  ): Promise<OAuthProviderMetadata | undefined> {
    const value: unknown = await this.#read(`${METADATA_KEY_PREFIX}${issuer}`);

    if (typeof value !== 'object' || value === null) {
      return undefined;
    }

    const {
      issuer: storedIssuer,
      jwksUri,
    }: { issuer?: unknown; jwksUri?: unknown } = value as {
      issuer?: unknown;
      jwksUri?: unknown;
    };

    if (storedIssuer !== issuer || typeof jwksUri !== 'string') {
      return undefined;
    }

    return {
      issuer,
      jwksUri,
    };
  }

  public async setKeySet(
    jwksUri: string,
    keySet: OAuthProviderKeySet,
  ): Promise<void> {
    await this.#writeIgnoringFailure(
      `${KEY_SET_KEY_PREFIX}${jwksUri}`,
      {
        fetchedAt: keySet.fetchedAt,
        keys: keySet.keys,
      },
      KEY_SET_EXPIRY_SECONDS,
    );
  }

  public async setMetadata(
    issuer: string,
    metadata: OAuthProviderMetadata,
  ): Promise<void> {
    await this.#writeIgnoringFailure(
      `${METADATA_KEY_PREFIX}${issuer}`,
      {
        issuer: metadata.issuer,
        jwksUri: metadata.jwksUri,
      },
      METADATA_EXPIRY_SECONDS,
    );
  }

  async #read(key: string): Promise<unknown> {
    try {
      const value: string | null = await withRedisCallTimeout(
        this.#redisClient.get(key),
      );

      return value === null ? undefined : JSON.parse(value);
    } catch {
      return undefined;
    }
  }

  async #writeIgnoringFailure(
    key: string,
    value: object,
    expirySeconds: number,
  ): Promise<void> {
    await withRedisCallTimeout(
      this.#redisClient.set(key, JSON.stringify(value), {
        expiration: {
          type: 'EX',
          value: expirySeconds,
        },
      }),
    ).catch(ignoreFailure);
  }
}

function ignoreFailure(): void {}
