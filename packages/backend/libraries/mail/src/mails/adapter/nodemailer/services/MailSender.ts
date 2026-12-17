import 'reflect-metadata';

import { EmailAddressService } from '@pimiento/backend-email-address';
import { inject, injectable } from 'inversify';
import { type NodemailerError, type Transporter } from 'nodemailer';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { mailSmtpTransporterIdentifier } from '../../../../smtp/adapter/inversify/models/mailSmtpTransporterIdentifier.js';
import { MailInvalidError } from '../../../application/models/MailInvalidError.js';
import { MailRejectedError } from '../../../application/models/MailRejectedError.js';
import { MailServerUnavailableError } from '../../../application/models/MailServerUnavailableError.js';
import { type Mail } from '../../../domain/models/Mail.js';
import { MailService } from '../../../domain/services/MailService.js';

const MAIL_REFUSAL_CODES: ReadonlySet<string> = new Set([
  'EENVELOPE',
  'EMESSAGE',
]);

const SENDER_COMMAND: string = 'MAIL FROM';

const NO_DISPLAY_NAME: string = '';

@injectable()
export class MailSender {
  readonly #emailAddressService: EmailAddressService =
    new EmailAddressService();
  readonly #mailService: MailService = new MailService();
  readonly #transporter: Transporter;
  readonly #environmentService: EnvironmentService;

  constructor(
    @inject(mailSmtpTransporterIdentifier)
    transporter: Transporter,
    @inject(EnvironmentService)
    environmentService: EnvironmentService,
  ) {
    this.#transporter = transporter;
    this.#environmentService = environmentService;
  }

  public async send(mail: Mail): Promise<void> {
    if (!this.#isValid(mail)) {
      throw new MailInvalidError();
    }

    if (!this.#emailAddressService.isCarriableAddress(mail.to)) {
      throw new MailRejectedError();
    }

    const environment: Environment = this.#environmentService.get();

    try {
      await this.#transporter.sendMail({
        from: {
          address: environment.fromAddress,
          name: environment.fromName,
        },
        html: mail.html,
        messageId: `<${mail.id}@${this.#emailAddressService.asciiDomainOf(environment.fromAddress)}>`,
        subject: mail.subject,
        text: mail.text,
        to: {
          address: mail.to,
          name: NO_DISPLAY_NAME,
        },
      });
    } catch (error: unknown) {
      throw this.#mapSendError(error);
    }
  }

  #isPermanentMailRefusal(error: unknown): boolean {
    if (!(error instanceof Error)) {
      return false;
    }

    const nodemailerError: NodemailerError = error;

    return (
      nodemailerError.code !== undefined &&
      MAIL_REFUSAL_CODES.has(nodemailerError.code) &&
      nodemailerError.command !== SENDER_COMMAND &&
      nodemailerError.permanent === true
    );
  }

  #isValid(mail: Mail): boolean {
    return (
      this.#mailService.isValidId(mail.id) &&
      this.#emailAddressService.isValidAddress(mail.to) &&
      this.#mailService.isValidSubject(mail.subject) &&
      this.#mailService.isValidBody(mail.text) &&
      (mail.html === undefined || this.#mailService.isValidBody(mail.html))
    );
  }

  #mapSendError(error: unknown): Error {
    if (this.#isPermanentMailRefusal(error)) {
      return new MailRejectedError(error);
    }

    return new MailServerUnavailableError(error);
  }
}
