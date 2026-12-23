export interface FulfillmentSetSearchCriteria {
  ids?: readonly string[];
  nameLike?: string;
  page: number;
  pageSize: number;
}
