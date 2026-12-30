import { type ServiceIdentifier } from 'inversify';

export const productEventOutputPortIdentifier: ServiceIdentifier<ProductEventOutputPort> =
  Symbol.for('product.ProductEventOutputPort');

export interface ProductEventOutputPort {
  publishCreated(productIds: readonly string[]): Promise<void>;
  publishDeleted(productIds: readonly string[]): Promise<void>;
  publishUpdated(productIds: readonly string[]): Promise<void>;
}
