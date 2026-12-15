import 'server-only';

import { type Session } from '../models/Session.ts';
import { readSessionCookie } from './sessionCookie.ts';
import { findSession } from './sessionRedisStore.ts';

export async function getCurrentSession(): Promise<Session | undefined> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId === undefined) {
    return undefined;
  }

  return findSession(sessionId);
}
