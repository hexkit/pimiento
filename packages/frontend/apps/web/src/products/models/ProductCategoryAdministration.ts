import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';

export interface ProductCategoryAdministration {
  categories: readonly ProductCategory[];
  taxClasses: readonly TaxClass[];
}
