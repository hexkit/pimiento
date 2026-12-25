import { type ServiceIdentifier } from 'inversify';

export const shippingProfileDirectoryOutputPortIdentifier: ServiceIdentifier<ShippingProfileDirectoryOutputPort> =
  Symbol.for('product.ShippingProfileDirectoryOutputPort');

export interface ShippingProfileDirectoryOutputPort {
  findExisting(storeId: string, ids: readonly string[]): Promise<string[]>;
}
