import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { EmailAddressService } from '@pimiento/backend-email-address';
import { inject, injectable } from 'inversify';

import { type Mail } from '../../domain/models/Mail.js';
import { MailService } from '../../domain/services/MailService.js';
import { MailInvalidError } from '../models/MailInvalidError.js';
import { SendMailCommand } from '../models/SendMailCommand.js';
import {
  type MailTransportOutputPort,
  mailTransportOutputPortIdentifier,
} from '../ports/MailTransportOutputPort.js';

@CommandHandler({
  command: SendMailCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class SendMailCommandHandler {
  readonly #emailAddressService: EmailAddressService =
    new EmailAddressService();
  readonly #mailService: MailService = new MailService();

  constructor(
    @inject(mailTransportOutputPortIdentifier)
    private readonly mailTransportOutputPort: MailTransportOutputPort,
  ) {}

  public async handle(command: SendMailCommand): Promise<void> {
    if (!this.#isValid(command)) {
      throw new MailInvalidError();
    }

    await this.mailTransportOutputPort.send(this.#buildMail(command));
  }

  #buildMail(command: SendMailCommand): Mail {
    const mail: Mail = {
      id: command.id,
      subject: command.subject,
      text: command.text,
      to: command.to,
    };

    if (command.html !== undefined) {
      mail.html = command.html;
    }

    return mail;
  }

  #isValid(command: SendMailCommand): boolean {
    return (
      this.#mailService.isValidId(command.id) &&
      this.#emailAddressService.isValidAddress(command.to) &&
      this.#mailService.isValidSubject(command.subject) &&
      this.#mailService.isValidBody(command.text) &&
      (command.html === undefined ||
        this.#mailService.isValidBody(command.html))
    );
  }
}
