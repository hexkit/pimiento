'use server';

import { redirect } from 'next/navigation';

import { deletePendingCartItemsCookie } from '../../carts/server/pendingCartItemsCookie.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type Session } from '../../sessions/models/Session.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import {
  deleteSessionCookie,
  readSessionCookie,
} from '../../sessions/server/sessionCookie.ts';
import {
  deleteSession,
  findSession,
} from '../../sessions/server/sessionRedisStore.ts';
import { type SignOutState } from '../models/SignOutState.ts';
import { revokeAccessToken } from '../server/revokeAccessToken.ts';

const SERVICE_UNAVAILABLE_STATE: SignOutState = {
  failureCode: 'service-unavailable',
};

export async function signOut(
  _previousState: SignOutState,
): Promise<SignOutState> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId !== undefined) {
    try {
      const session: Session | undefined = await findSession(sessionId);

      if (session !== undefined && !(await isTokenEnded(session))) {
        return SERVICE_UNAVAILABLE_STATE;
      }

      await deleteSession(sessionId);
    } catch (error: unknown) {
      if (error instanceof SessionStoreUnavailableError) {
        return SERVICE_UNAVAILABLE_STATE;
      }

      throw error;
    }

    await deleteSessionCookie();
  }

  await deletePendingCartItemsCookie();

  redirect('/');
}

async function isTokenEnded(session: Session): Promise<boolean> {
  const result: HttpApiResult<undefined> = await revokeAccessToken(
    session.accessToken,
  );

  return result.isSuccess || result.code === 'authentication-required';
}
