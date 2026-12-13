import { type ServiceIdentifier } from 'inversify';
import { type RedisClientType } from 'redis';

export const authRedisClientIdentifier: ServiceIdentifier<RedisClientType> =
  Symbol.for('auth.RedisClient');
