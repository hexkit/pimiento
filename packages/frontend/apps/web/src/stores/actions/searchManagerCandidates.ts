'use server';

import { type UserPage } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { searchUsersByEmail } from '../../users/server/userSearchHttpApi.ts';
import { type ManagerCandidateSearchState } from '../models/ManagerCandidateSearchState.ts';
import { MANAGER_CANDIDATE_PAGE_SIZE } from '../models/storeAdministrationLimits.ts';

export async function searchManagerCandidates(
  _previousState: ManagerCandidateSearchState,
  formData: FormData,
): Promise<ManagerCandidateSearchState> {
  const emailLike: string = readFormText(formData, 'emailLike').trim();
  const result: HttpApiResult<UserPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<UserPage>> =>
      searchUsersByEmail(accessToken, emailLike, MANAGER_CANDIDATE_PAGE_SIZE),
  );

  if (!result.isSuccess) {
    return { emailLike, failureCode: result.code, users: undefined };
  }

  return { emailLike, failureCode: undefined, users: result.value.items };
}
