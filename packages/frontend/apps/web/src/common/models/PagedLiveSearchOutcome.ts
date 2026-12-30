import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ItemPage } from './ItemPage.ts';

export interface PagedLiveSearchOutcome<TItem> {
  result: HttpApiResult<ItemPage<TItem>>;
  text: string | undefined;
}
