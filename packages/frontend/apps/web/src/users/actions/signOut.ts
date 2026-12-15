'use server';

import { redirect } from 'next/navigation';

import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import {
  deleteSessionCookie,
  readSessionCookie,
} from '../../sessions/server/sessionCookie.ts';
import { deleteSession } from '../../sessions/server/sessionRedisStore.ts';
import { type SignOutState } from '../models/SignOutState.ts';

export async function signOut(
  _previousState: SignOutState,
): Promise<SignOutState> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId !== undefined) {
    try {
      await deleteSession(sessionId);
    } catch (error: unknown) {
      if (error instanceof SessionStoreUnavailableError) {
        return { failureCode: 'service-unavailable' };
      }

      throw error;
    }

    await deleteSessionCookie();
  }

  redirect('/');
}
