import { redirect } from 'next/navigation';
import { type NextRequest } from 'next/server';

import { buildReturnHref } from '../../sessions/calculations/buildReturnHref.ts';
import { readReturnPath } from '../../sessions/calculations/readReturnPath.ts';
import { LOGIN_PATH } from '../../sessions/data/loginPath.ts';
import { returnPathParameter } from '../../sessions/data/returnPathParameter.ts';
import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';

export async function GET(request: NextRequest): Promise<never> {
  await deleteEndedSessionCookie();

  redirect(
    buildReturnHref(
      LOGIN_PATH,
      readReturnPath(request.nextUrl.searchParams.get(returnPathParameter)),
    ),
  );
}
