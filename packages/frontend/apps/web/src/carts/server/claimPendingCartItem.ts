import 'server-only';

import { randomUUID } from 'node:crypto';

import { type RedisClientType } from 'redis';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { withRedisCallTimeout } from '../../redis/calculations/withRedisCallTimeout.ts';
import { getRedisClient } from '../../redis/server/getRedisClient.ts';
import { PENDING_CART_ITEM_CLAIM_LIFE_SECONDS } from '../models/cartLimits.ts';

const DELETE_KEY_WITH_VALUE_SCRIPT: string =
  "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0";
const KEY_PREFIX: string = 'web:pending-cart-item:';

/** Answers true to one caller only, so an item that waits is added once. */
export async function claimPendingCartItem(
  pendingCartItemId: string,
): Promise<HttpApiResult<boolean>> {
  const claimantId: string = randomUUID();
  const key: string = `${KEY_PREFIX}${pendingCartItemId}`;
  const redisClient: RedisClientType = await getRedisClient();
  let reply: string | null;

  try {
    reply = await withRedisCallTimeout(
      redisClient.set(key, claimantId, {
        condition: 'NX',
        expiration: { type: 'EX', value: PENDING_CART_ITEM_CLAIM_LIFE_SECONDS },
      }),
    );
  } catch (_error: unknown) {
    releaseClaim(redisClient, key, claimantId);

    return { code: 'service-unavailable', isSuccess: false };
  }

  return { isSuccess: true, value: reply !== null };
}

/**
 * Redis may still store a claim whose answer came too late. It runs the commands
 * of a client in order, so it deletes the claim right after that.
 */
function releaseClaim(
  redisClient: RedisClientType,
  key: string,
  claimantId: string,
): void {
  redisClient
    .eval(DELETE_KEY_WITH_VALUE_SCRIPT, {
      arguments: [claimantId],
      keys: [key],
    })
    .catch(ignoreError);
}

function ignoreError(): void {}
