import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import {
  type AuthRedisClient,
  authRedisClientIdentifier,
} from '../../../../redis/adapter/inversify/models/AuthRedisClient.js';
import { isOAuthProviderKeys } from '../../oauth/calculations/isOAuthProviderKeys.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';

const KEY_SET_EXPIRY_SECONDS: number = 3600;
const KEY_SET_KEY_PREFIX: string = 'auth:oauth:jwks:';
const METADATA_EXPIRY_SECONDS: number = 86400;
const METADATA_KEY_PREFIX: string = 'auth:oauth:metadata:';
const REDIS_CALL_TIMEOUT_MS: number = 250;

/**
 * Redis is a cache here: an outage or a slow call is a miss, never a failure.
 */
@injectable()
export class OAuthProviderRedisCache {
  constructor(
    @inject(authRedisClientIdentifier)
    private readonly redisClient: AuthRedisClient,
  ) {}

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
    await this.#write(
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
    await this.#write(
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
      const value: string | null = await this.#withTimeout(
        this.redisClient.get(key),
      );

      return value === null ? undefined : JSON.parse(value);
    } catch {
      return undefined;
    }
  }

  async #withTimeout<T>(promise: Promise<T>): Promise<T> {
    let timeout: NodeJS.Timeout | undefined;

    try {
      return await Promise.race([
        promise,
        new Promise<never>(
          (
            _resolve: (value: never) => void,
            reject: (reason: Error) => void,
          ) => {
            timeout = setTimeout(() => {
              reject(new Error('Redis call timed out'));
            }, REDIS_CALL_TIMEOUT_MS);
          },
        ),
      ]);
    } finally {
      clearTimeout(timeout);
    }
  }

  async #write(
    key: string,
    value: object,
    expirySeconds: number,
  ): Promise<void> {
    try {
      await this.#withTimeout(
        this.redisClient.set(key, JSON.stringify(value), {
          expiration: {
            type: 'EX',
            value: expirySeconds,
          },
        }),
      );
    } catch {
      // A failed write only costs a later provider read.
    }
  }
}
