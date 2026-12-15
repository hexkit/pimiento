import 'server-only';

import { type User } from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { type Session } from '../../sessions/models/Session.ts';
import { readSessionCookie } from '../../sessions/server/sessionCookie.ts';
import {
  deleteSession,
  findSession,
} from '../../sessions/server/sessionRedisStore.ts';
import { CurrentUserUnavailableError } from '../models/CurrentUserUnavailableError.ts';

export async function getCurrentUser(): Promise<User | undefined> {
  const sessionId: string | undefined = await readSessionCookie();

  if (sessionId === undefined) {
    return undefined;
  }

  const session: Session | undefined = await findSession(sessionId);

  if (session === undefined) {
    return undefined;
  }

  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const result: HttpApiResult<User> = await getFromHttpApi<User>(
    httpApiUrl,
    '/v1/users/me',
    buildHttpApiBearerHeaders(session.accessToken),
  );

  if (result.isSuccess) {
    return result.value;
  }

  if (result.code === 'authentication-required') {
    await deleteSession(sessionId);

    return undefined;
  }

  throw new CurrentUserUnavailableError(result.code);
}
