import { type ServiceIdentifier } from 'inversify';

export const authRedisClientIdentifier: ServiceIdentifier<AuthRedisClient> =
  Symbol.for('auth.RedisClient');

interface AuthRedisSetOptions {
  expiration: {
    type: 'EX';
    value: number;
  };
}

/**
 * The part of the Redis client the auth application uses.
 */
export interface AuthRedisClient {
  readonly isOpen: boolean;
  close(): Promise<void>;
  get(key: string): Promise<string | null>;
  set(
    key: string,
    value: string,
    options: AuthRedisSetOptions,
  ): Promise<unknown>;
}
