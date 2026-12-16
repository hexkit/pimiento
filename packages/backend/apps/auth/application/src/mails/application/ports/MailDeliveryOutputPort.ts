import { type Mail } from '@pimiento/backend-mail';
import { type ServiceIdentifier } from 'inversify';

export const mailDeliveryOutputPortIdentifier: ServiceIdentifier<MailDeliveryOutputPort> =
  Symbol.for('auth.MailDeliveryOutputPort');

export interface MailDeliveryOutputPort {
  send(mail: Mail): Promise<void>;
}
