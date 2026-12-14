import { type ServiceIdentifier } from 'inversify';

import { type Mail } from '../../domain/models/Mail.js';

export const mailTransportOutputPortIdentifier: ServiceIdentifier<MailTransportOutputPort> =
  Symbol.for('mail.MailTransportOutputPort');

export interface MailTransportOutputPort {
  send(mail: Mail): Promise<void>;
}
