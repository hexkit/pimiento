import 'server-only';

import { type UserPage } from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';

export async function searchUsersByEmail(
  accessToken: string,
  emailLike: string,
  pageSize: number,
): Promise<HttpApiResult<UserPage>> {
  return searchUsers(
    accessToken,
    new URLSearchParams({ emailLike, pageSize: String(pageSize) }),
  );
}

export async function searchUsersByIds(
  accessToken: string,
  userIds: readonly string[],
): Promise<HttpApiResult<UserPage>> {
  const query: URLSearchParams = new URLSearchParams(
    userIds.map((userId: string): [string, string] => ['ids', userId]),
  );

  query.set('pageSize', String(userIds.length));

  return searchUsers(accessToken, query);
}

async function searchUsers(
  accessToken: string,
  query: URLSearchParams,
): Promise<HttpApiResult<UserPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<UserPage>(
    httpApiUrl,
    `/v1/users?${query.toString()}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}
