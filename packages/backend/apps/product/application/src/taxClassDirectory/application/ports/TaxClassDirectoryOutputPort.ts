import { type ServiceIdentifier } from 'inversify';

export const taxClassDirectoryOutputPortIdentifier: ServiceIdentifier<TaxClassDirectoryOutputPort> =
  Symbol.for('product.TaxClassDirectoryOutputPort');

export interface TaxClassDirectoryOutputPort {
  findExisting(storeId: string, ids: readonly string[]): Promise<string[]>;
}
