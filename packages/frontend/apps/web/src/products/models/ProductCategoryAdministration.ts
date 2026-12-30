import {
  type ProductCategoryPage,
  type TaxClass,
} from '@pimiento/backend-http';

export interface ProductCategoryAdministration {
  categoryPage: ProductCategoryPage;
  taxClasses: readonly TaxClass[];
}
