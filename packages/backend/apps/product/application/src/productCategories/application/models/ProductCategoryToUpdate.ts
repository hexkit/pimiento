export interface ProductCategoryToUpdate {
  description: string | undefined;
  handle: string | undefined;
  id: string;
  isActive: boolean | undefined;
  isInternal: boolean | undefined;
  name: string | undefined;
  parentCategoryId: string | null | undefined;
  rank: number | undefined;
  storeId: string;
  taxClassId: string | null | undefined;
}
