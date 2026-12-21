'use server';

import { type User, type UserPage } from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchUsersByEmail } from '../../users/server/userSearchHttpApi.ts';

export async function searchManagerCandidates(
  emailLike: string,
): Promise<HttpApiResult<User[]>> {
  const result: HttpApiResult<UserPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<UserPage>> =>
      searchUsersByEmail(accessToken, emailLike, LIVE_SEARCH_RESULT_COUNT),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
