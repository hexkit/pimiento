import { type ServiceIdentifier } from 'inversify';

export const userEventOutputPortIdentifier: ServiceIdentifier<UserEventOutputPort> =
  Symbol.for('auth.UserEventOutputPort');

export interface UserEventOutputPort {
  publishCreated(userIds: readonly string[]): Promise<void>;
}
