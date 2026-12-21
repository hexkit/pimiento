import { type User } from '@pimiento/backend-http';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export interface ManagerCandidateSearchState {
  emailLike: string;
  failureCode: HttpApiFailureCode | undefined;
  users: readonly User[] | undefined;
}
