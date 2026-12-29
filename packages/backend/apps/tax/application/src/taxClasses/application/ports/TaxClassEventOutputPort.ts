import { type ServiceIdentifier } from 'inversify';

export const taxClassEventOutputPortIdentifier: ServiceIdentifier<TaxClassEventOutputPort> =
  Symbol.for('tax.TaxClassEventOutputPort');

export interface TaxClassEventOutputPort {
  publishCreated(taxClassIds: readonly string[]): Promise<void>;
  publishDeleted(taxClassIds: readonly string[]): Promise<void>;
}
