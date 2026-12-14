import { type Mail } from '../../domain/models/Mail.js';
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

  public static get withEmptyHtml(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      html: '',
    };

    return fixture;
  }

  public static get withEmptySubject(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      subject: '',
    };

    return fixture;
  }

  public static get withEmptyText(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      text: '',
    };

    return fixture;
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

  public static get withIdNotUuid(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      id: 'welcome-ana',
    };

    return fixture;
  }

  public static get withQuotedTo(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      to: '"ana maria"@example.com',
    };

    return fixture;
  }

  public static get withToNotCarriable(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      to: '"ana<bob>"@example.com',
    };

    return fixture;
  }

  public static get withToReadAsIpv4Address(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      to: 'ana@123',
    };

    return fixture;
  }

  public static get withToTwoAddresses(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      to: 'ana@example.com,bob@example.com',
    };

    return fixture;
  }
}
