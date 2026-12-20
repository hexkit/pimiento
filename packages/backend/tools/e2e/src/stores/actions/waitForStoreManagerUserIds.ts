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
  let userIds: string[] | undefined;

  for (;;) {
    try {
      userIds = await listStoreManagerUserIds(
        world,
        name,
        storeAlias,
        deadline - Date.now(),
      );
    } catch (error: unknown) {
      if (Date.now() < deadline) {
        throw error;
      }

      throw buildDeadlineError(storeAlias, userIds, expectedUserIds, error);
    }

    if (isDeepStrictEqual(userIds, expectedUserIds)) {
      return;
    }

    const remainingMs: number = deadline - Date.now();

    if (remainingMs <= 0) {
      throw buildDeadlineError(storeAlias, userIds, expectedUserIds, undefined);
    }

    await setTimeout(Math.min(POLL_INTERVAL_MS, remainingMs));
  }
}

function buildDeadlineError(
  storeAlias: string,
  userIds: string[] | undefined,
  expectedUserIds: readonly string[],
  cause: unknown,
): Error {
  const lastAnswer: string =
    userIds === undefined ? 'never listed' : `were ${JSON.stringify(userIds)}`;

  return new Error(
    `The managers of the store "${storeAlias}" ${lastAnswer} instead of ${JSON.stringify(expectedUserIds)} after ${WAIT_TIMEOUT_MS.toString()} ms`,
    { cause },
  );
}
