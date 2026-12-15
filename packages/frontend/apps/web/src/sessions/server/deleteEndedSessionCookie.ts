import 'server-only';

import { type Session } from '../models/Session.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import { deleteSessionCookie, readSessionCookie } from './sessionCookie.ts';
import { findSession } from './sessionRedisStore.ts';

export async function deleteEndedSessionCookie(): Promise<void> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId === undefined) {
    return;
  }

  let session: Session | undefined;

  try {
    session = await findSession(sessionId);
  } catch (error: unknown) {
    if (error instanceof SessionStoreUnavailableError) {
      return;
    }

    throw error;
  }

  if (session === undefined) {
    await deleteSessionCookie();
  }
}
