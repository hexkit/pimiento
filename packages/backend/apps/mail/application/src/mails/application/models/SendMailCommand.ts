import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type Mail } from '../../domain/models/Mail.js';

@Command({
  identifier: 'mail.mail.send',
})
export class SendMailCommand {
  public readonly html: string | undefined;
  public readonly id: string;
  public readonly subject: string;
  public readonly text: string;
  public readonly to: string;

  constructor(mail: Mail) {
    this.html = mail.html;
    this.id = mail.id;
    this.subject = mail.subject;
    this.text = mail.text;
    this.to = mail.to;
  }
}
