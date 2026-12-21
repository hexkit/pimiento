import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';

export interface LiveSearchOutcome<TItem> {
  result: HttpApiResult<readonly TItem[]>;
  text: string;
}
