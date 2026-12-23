import { type OAuthIssuerSubject } from './OAuthIssuerSubject.js';

export interface UserFindFilters {
  readonly email?: string | undefined;
  readonly emailLike?: string | undefined;
  readonly ids?: readonly string[] | undefined;
  readonly oauthIdentity?: OAuthIssuerSubject | undefined;
}
