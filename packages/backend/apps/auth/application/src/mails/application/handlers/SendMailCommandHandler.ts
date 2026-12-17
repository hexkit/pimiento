import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { type Mail } from '@pimiento/backend-mail';
import { inject, injectable } from 'inversify';

import { SendMailCommand } from '../models/SendMailCommand.js';
import {
  type MailDeliveryOutputPort,
  mailDeliveryOutputPortIdentifier,
} from '../ports/MailDeliveryOutputPort.js';

@CommandHandler({
  command: SendMailCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class SendMailCommandHandler {
  readonly #mailDeliveryOutputPort: MailDeliveryOutputPort;

  constructor(
    @inject(mailDeliveryOutputPortIdentifier)
    mailDeliveryOutputPort: MailDeliveryOutputPort,
  ) {
    this.#mailDeliveryOutputPort = mailDeliveryOutputPort;
  }

  public async handle(command: SendMailCommand): Promise<void> {
    await this.#mailDeliveryOutputPort.send(this.#buildMail(command));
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
}
