/** The list shows the whole store, what a search matches, or what is directly under a category. */
export interface ProductCategoryListFilter {
  parentCategoryId: string | undefined;
  searchText: string | undefined;
}
