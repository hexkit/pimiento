export interface ProductCategory {
  createdAt: Date;
  description: string;
  handle: string;
  id: string;
  isActive: boolean;
  isInternal: boolean;
  mpath: string;
  name: string;
  parentCategoryId: string | null;
  rank: number;
  storeId: string;
  taxClassId: string | null;
  updatedAt: Date;
}
