import { type SearchWindow } from '../../../searches/application/models/SearchWindow.js';

export interface GeoZoneSearchCriteria extends SearchWindow {
  serviceZoneId: string;
}
