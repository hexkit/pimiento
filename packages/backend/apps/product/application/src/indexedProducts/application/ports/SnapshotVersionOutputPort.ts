import { type ServiceIdentifier } from 'inversify';

export const snapshotVersionOutputPortIdentifier: ServiceIdentifier<SnapshotVersionOutputPort> =
  Symbol.for('product.SnapshotVersionOutputPort');

export interface SnapshotVersionOutputPort {
  /**
   * A version that grows across every instance. Take it before reading the
   * products, so a snapshot never carries a newer version than its data.
   */
  take(): Promise<number>;
}
