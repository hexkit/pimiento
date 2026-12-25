import { type ServiceIdentifier } from 'inversify';

export const shippingProfileEventOutputPortIdentifier: ServiceIdentifier<ShippingProfileEventOutputPort> =
  Symbol.for('fulfillment.ShippingProfileEventOutputPort');

export interface ShippingProfileEventOutputPort {
  publishCreated(shippingProfileIds: readonly string[]): Promise<void>;
  publishDeleted(shippingProfileIds: readonly string[]): Promise<void>;
}
