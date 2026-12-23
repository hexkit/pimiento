import { type Builder } from '@pimiento/backend-patterns';

import { type AccessTokenFindFilters } from '../../../application/models/AccessTokenFindFilters.js';
import { buildAccessTokenKey } from '../calculations/buildAccessTokenKey.js';

export class AccessTokenKeysFromFindFiltersBuilder implements Builder<
  string[],
  [AccessTokenFindFilters]
> {
  public build(filters: AccessTokenFindFilters): string[] {
    return filters.tokenHashes.map(buildAccessTokenKey);
  }
}
