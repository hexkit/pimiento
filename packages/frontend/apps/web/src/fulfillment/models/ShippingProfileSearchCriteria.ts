export interface ShippingProfileSearchCriteria {
  ids?: readonly string[];
  nameLike?: string;
  page: number;
  pageSize: number;
}
