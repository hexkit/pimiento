import { type ProductOptionValue } from '@pimiento/backend-http';

export interface ScenarioProductOption {
  id: string;
  storeId: string;
  values: ProductOptionValue[];
}
