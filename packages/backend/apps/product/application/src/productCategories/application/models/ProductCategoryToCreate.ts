export interface ProductCategoryToCreate {
  description: string | undefined;
  handle: string | undefined;
  isActive: boolean;
  isInternal: boolean;
  name: string;
  parentCategoryId: string | undefined;
  rank: number | undefined;
  storeId: string;
  taxClassId: string | undefined;
}
