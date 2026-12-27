export interface StoreSearchCriteria {
  ids?: readonly string[];
  nameLike?: string;
  page: number;
  pageSize: number;
}
