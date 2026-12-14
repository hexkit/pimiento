import { type ServiceIdentifier } from 'inversify';
import { type Transporter } from 'nodemailer';

export const mailSmtpTransporterIdentifier: ServiceIdentifier<Transporter> =
  Symbol.for('mail.SmtpTransporter');
