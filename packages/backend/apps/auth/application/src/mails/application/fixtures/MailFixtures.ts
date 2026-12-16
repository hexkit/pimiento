import { type Mail } from '@pimiento/backend-mail';

import { SendMailCommand } from '../models/SendMailCommand.js';

export class MailFixtures {
  public static get any(): Mail {
    const fixture: Mail = {
      id: '6a920dea-cce7-4360-ab93-1dfe2b7477a2',
      subject: 'Confirma tu dirección de correo',
      text: 'Hola, Begoña',
      to: 'ana@example.com',
    };

    return fixture;
  }

  public static get anyCommand(): SendMailCommand {
    return new SendMailCommand(MailFixtures.any);
  }

  public static get withHtml(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      html: '<p>Hola, Begoña</p>',
    };

    return fixture;
  }

  public static get withHtmlCommand(): SendMailCommand {
    return new SendMailCommand(MailFixtures.withHtml);
  }
}
