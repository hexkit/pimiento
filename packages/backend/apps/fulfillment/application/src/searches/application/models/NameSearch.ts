import { type PageRequest } from './PageRequest.js';

export interface NameSearch extends PageRequest {
  readonly ids: readonly string[] | undefined;
  readonly nameLike: string | undefined;
}
