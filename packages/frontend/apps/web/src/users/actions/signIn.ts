'use server';

import {
  type Authentication,
  type PasswordCredentials,
} from '@pimiento/backend-http';
import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionStoreUnavailableError } from '../../sessions/models/SessionStoreUnavailableError.ts';
import { writeSessionCookie } from '../../sessions/server/sessionCookie.ts';
import { createSession } from '../../sessions/server/sessionRedisStore.ts';
import { readPasswordCredentials } from '../calculations/readPasswordCredentials.ts';
import { type SignInState } from '../models/SignInState.ts';
import { signInWithPassword } from '../server/signInWithPassword.ts';

export async function signIn(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const credentials: PasswordCredentials = readPasswordCredentials(formData);
  const result: HttpApiResult<Authentication> =
    await signInWithPassword(credentials);

  if (!result.isSuccess) {
    return { email: credentials.email, failureCode: result.code };
  }

  try {
    const sessionId: string = await createSession(result.value);

    await writeSessionCookie(sessionId, new Date(result.value.expiresAt));
  } catch (error: unknown) {
    if (error instanceof SessionStoreUnavailableError) {
      return { email: credentials.email, failureCode: 'service-unavailable' };
    }

    throw error;
  }

  redirect('/account');
}
