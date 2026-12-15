import 'server-only';

import { cookies } from 'next/headers';

import { SESSION_LIFETIME_SECONDS } from '../models/sessionLifetime.ts';

export const SESSION_COOKIE_NAME: string = 'pimiento_session';

export async function deleteSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE_NAME);
}

export async function readSessionCookie(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE_NAME)?.value;
}

export async function writeSessionCookie(sessionId: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    maxAge: SESSION_LIFETIME_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}
