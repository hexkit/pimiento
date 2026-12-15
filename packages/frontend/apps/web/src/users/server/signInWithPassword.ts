import 'server-only';

import {
  type Authentication,
  type PasswordCredentials,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiForwardingHeaders } from '../../http/server/buildHttpApiForwardingHeaders.ts';

export async function signInWithPassword(
  credentials: PasswordCredentials,
): Promise<HttpApiResult<Authentication>> {
  const { httpApiForwarding, httpApiUrl }: WebEnvironment =
    await readWebEnvironment();

  return postToHttpApi<Authentication>(
    httpApiUrl,
    '/v1/authentications/password',
    credentials,
    await buildHttpApiForwardingHeaders(httpApiForwarding),
  );
}
