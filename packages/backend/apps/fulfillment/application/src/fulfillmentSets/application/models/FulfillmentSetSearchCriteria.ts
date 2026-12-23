import { type SearchWindow } from '../../../searches/application/models/SearchWindow.js';

export interface FulfillmentSetSearchCriteria extends SearchWindow {
  ids: readonly string[] | undefined;
  nameLike: string | undefined;
  storeId: string;
}
