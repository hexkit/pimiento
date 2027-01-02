import 'server-only';

import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { type Session } from '../models/Session.ts';
import { SessionStoreUnavailableError } from '../models/SessionStoreUnavailableError.ts';
import { readSessionCookie } from './sessionCookie.ts';
import { deleteSession, findSession } from './sessionRedisStore.ts';

const SIGNED_OUT_FAILURE: HttpApiFailure = {
  code: 'authentication-required',
  isSuccess: false,
};

/** Answers `authentication-required` when nobody is signed in. */
export async function callWithSessionToken<TValue>(
  call: (accessToken: string) => Promise<HttpApiResult<TValue>>,
): Promise<HttpApiResult<TValue>> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId === undefined) {
    return SIGNED_OUT_FAILURE;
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
    return SIGNED_OUT_FAILURE;
  }

  const result: HttpApiResult<TValue> = await call(session.accessToken);

  if (!result.isSuccess && result.code === 'authentication-required') {
    await deleteEndedSession(sessionId);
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
