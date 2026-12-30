export interface ItemPage<TItem> {
  items: readonly TItem[];
  page: number;
  pageSize: number;
}
