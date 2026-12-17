import { type Mail } from '../models/Mail.js';

export class MailFixtures {
  public static get any(): Mail {
    const fixture: Mail = {
      id: 'va5g3pur',
      recipients: ['alice@e2e.pimiento.test'],
      subject: 'Verify your email address',
      text: 'Open the link below to verify your email address.\n\nhttp://localhost:5173/verify-email?token=verification-token\n',
    };

    return fixture;
  }

  public static get withTextWithLinkWithoutToken(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      text: 'Visit http://localhost:5173/help for help.\n',
    };

    return fixture;
  }

  public static get withTextWithLinkWithoutTokenAndLinkWithToken(): Mail {
    const fixture: Mail = {
      ...MailFixtures.any,
      text: 'Visit http://localhost:5173/help or http://localhost:5173/reset-password?token=reset-token\n',
    };

    return fixture;
  }
}
