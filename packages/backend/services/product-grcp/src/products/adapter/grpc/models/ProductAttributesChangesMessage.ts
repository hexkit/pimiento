import {
  type NullableDouble,
  type NullableString,
} from '@pimiento/backend-product-grpc';

export interface ProductAttributesChangesMessage {
  height?: NullableDouble | undefined;
  hsCode?: NullableString | undefined;
  length?: NullableDouble | undefined;
  material?: NullableString | undefined;
  midCode?: NullableString | undefined;
  originCountry?: NullableString | undefined;
  weight?: NullableDouble | undefined;
  width?: NullableDouble | undefined;
}
