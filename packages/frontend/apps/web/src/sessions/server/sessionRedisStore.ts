import 'server-only';

import { randomBytes } from 'node:crypto';

import { type RedisClientType } from 'redis';

import { withRedisCallTimeout } from '../../redis/calculations/withRedisCallTimeout.ts';
import { getRedisClient } from '../../redis/server/getRedisClient.ts';
import { hashSessionId } from '../calculations/hashSessionId.ts';
import { type Session } from '../models/Session.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';

const KEY_PREFIX: string = 'web:session:';
const SESSION_ID_BYTES: number = 32;

export async function createSession(session: Session): Promise<string> {
  const sessionId: string = randomBytes(SESSION_ID_BYTES).toString('base64url');

  await callRedis(async (redisClient: RedisClientType) =>
    redisClient.set(buildKey(sessionId), JSON.stringify(session), {
      expiration: { type: 'PXAT', value: Date.parse(session.expiresAt) },
    }),
  );

  return sessionId;
}

export async function deleteSession(sessionId: string): Promise<void> {
  await callRedis(async (redisClient: RedisClientType) =>
    redisClient.del(buildKey(sessionId)),
  );
}

export async function findSession(
  sessionId: string,
): Promise<Session | undefined> {
  const serializedSession: string | null = await callRedis(
    async (redisClient: RedisClientType) =>
      redisClient.get(buildKey(sessionId)),
  );

  if (serializedSession === null) {
    return undefined;
  }

  const storedSession: unknown = JSON.parse(serializedSession);

  return hasAccessToken(storedSession) ? storedSession : undefined;
}

function hasAccessToken(storedSession: unknown): storedSession is Session {
  return (
    typeof storedSession === 'object' &&
    storedSession !== null &&
    'accessToken' in storedSession &&
    typeof storedSession.accessToken === 'string'
  );
}

function buildKey(sessionId: string): string {
  return `${KEY_PREFIX}${hashSessionId(sessionId)}`;
}

async function callRedis<T>(
  call: (redisClient: RedisClientType) => Promise<T>,
): Promise<T> {
  try {
    return await withRedisCallTimeout(call(await getRedisClient()));
  } catch (error: unknown) {
    throw new SessionStoreUnavailableError(error);
  }
}
