import { type SearchWindow } from '../../../searches/application/models/SearchWindow.js';

export interface ServiceZoneSearchCriteria extends SearchWindow {
  fulfillmentSetId: string;
  nameLike: string;
}
