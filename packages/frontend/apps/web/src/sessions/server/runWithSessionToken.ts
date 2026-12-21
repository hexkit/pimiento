import 'server-only';

import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type Session } from '../models/Session.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import { readSessionCookie } from './sessionCookie.ts';
import { deleteSession, findSession } from './sessionRedisStore.ts';

const SESSION_ENDED_PATH: string = '/session-ended';

export async function runWithSessionToken<TValue>(
  call: (accessToken: string) => Promise<HttpApiResult<TValue>>,
): Promise<HttpApiResult<TValue>> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId === undefined) {
    redirect(SESSION_ENDED_PATH);
  }

  let session: Session | undefined;

  try {
    session = await findSession(sessionId);
  } catch (error: unknown) {
    if (error instanceof SessionStoreUnavailableError) {
      return { code: 'service-unavailable', isSuccess: false };
    }

    throw error;
  }

  if (session === undefined) {
    redirect(SESSION_ENDED_PATH);
  }

  const result: HttpApiResult<TValue> = await call(session.accessToken);

  if (!result.isSuccess && result.code === 'authentication-required') {
    await deleteEndedSession(sessionId);

    redirect(SESSION_ENDED_PATH);
  }

  return result;
}

async function deleteEndedSession(sessionId: string): Promise<void> {
  try {
    await deleteSession(sessionId);
  } catch (error: unknown) {
    if (!(error instanceof SessionStoreUnavailableError)) {
      throw error;
    }
  }
}
