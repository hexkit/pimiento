import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';

export interface PublishedProductOption {
  id: string;
  title: string;
  values: ProductOptionValue[];
}
