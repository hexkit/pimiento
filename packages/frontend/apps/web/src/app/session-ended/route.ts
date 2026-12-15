import { redirect } from 'next/navigation';

import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';

export async function GET(): Promise<never> {
  await deleteEndedSessionCookie();

  redirect('/login');
}
