export interface CreateProductCategoryCommand {
  description: string;
  handle: string;
  id: string;
  isActive: boolean;
  isInternal: boolean;
  name: string;
  parentCategoryId: string | null;
  rank: number;
  storeId: string;
  taxClassId: string | null;
}
