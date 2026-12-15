import 'server-only';

import { createClient, type RedisClientType } from 'redis';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { withRedisCallTimeout } from '../calculations/withRedisCallTimeout.ts';

const COMMANDS_QUEUE_MAX_LENGTH: number = 1000;

let redisClientPromise: Promise<RedisClientType> | undefined;

export async function getRedisClient(): Promise<RedisClientType> {
  redisClientPromise ??= connectWithinCallTimeout();

  return redisClientPromise;
}

async function connectWithinCallTimeout(): Promise<RedisClientType> {
  const { redisUrl }: WebEnvironment = await readWebEnvironment();
  const client: RedisClientType = createClient({
    commandsQueueMaxLength: COMMANDS_QUEUE_MAX_LENGTH,
    disableOfflineQueue: true,
    url: redisUrl,
  });

  client.on('error', ignoreError);

  await withRedisCallTimeout(client.connect()).catch(ignoreError);

  return client;
}

function ignoreError(): void {}
