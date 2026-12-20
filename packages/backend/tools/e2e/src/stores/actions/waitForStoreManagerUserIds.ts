import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { listStoreManagerUserIds } from './listStoreManagerUserIds.js';

const POLL_INTERVAL_MS: number = 100;
const WAIT_TIMEOUT_MS: number = 5_000;

export async function waitForStoreManagerUserIds(
  world: E2eWorld,
  name: string,
  storeAlias: string,
  expectedUserIds: readonly string[],
): Promise<void> {
  const deadline: number = Date.now() + WAIT_TIMEOUT_MS;
  let userIds: string[] = await listStoreManagerUserIds(
    world,
    name,
    storeAlias,
  );

  while (
    !isDeepStrictEqual(userIds, expectedUserIds) &&
    Date.now() < deadline
  ) {
    await setTimeout(POLL_INTERVAL_MS);

    userIds = await listStoreManagerUserIds(world, name, storeAlias);
  }

  if (!isDeepStrictEqual(userIds, expectedUserIds)) {
    throw new Error(
      `The managers of the store "${storeAlias}" were ${JSON.stringify(userIds)} instead of ${JSON.stringify(expectedUserIds)} after ${WAIT_TIMEOUT_MS.toString()} ms`,
    );
  }
}
