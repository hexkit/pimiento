export interface ProductTermSearchCriteria {
  page: number;
  pageSize: number;
  productIds?: readonly string[];
  value?: string;
  valueLike?: string;
}
