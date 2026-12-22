import { type SearchWindow } from '../../../searches/application/models/SearchWindow.js';

export interface FulfillmentSetSearchCriteria extends SearchWindow {
  nameLike: string;
  storeId: string;
}
