import { setTimeout } from 'node:timers/promises';

import { type Mail } from '../models/Mail.js';
import { type MaildevMailboxDriverOptions } from '../models/MaildevMailboxDriverOptions.js';
import { type MailQuery } from '../models/MailQuery.js';
import { maildevMailsSchema } from '../schemas/maildevMailsSchema.js';

const MAILS_PATH: string = '/api/email';
const HEALTH_PATH: string = '/api/healthz';
const RECIPIENT_FILTER: string = 'to.address';
const SUBJECT_FILTER: string = 'subject';

export class MaildevMailboxDriver {
  readonly #options: MaildevMailboxDriverOptions;

  constructor(options: MaildevMailboxDriverOptions) {
    this.#options = options;
  }

  public async deleteMailsTo(recipient: string): Promise<void> {
    const mails: Mail[] = await this.findMails({ recipient });

    for (const mail of mails) {
      await this.#deleteMail(mail.id);
    }
  }

  public async findMails(query: MailQuery): Promise<Mail[]> {
    const response: Response = await fetch(this.#buildMailsUrl(query));

    if (!response.ok) {
      throw new Error(
        `MailDev answered ${response.status.toString()} listing mails`,
      );
    }

    return maildevMailsSchema.parse(await response.json());
  }

  public async isReachable(): Promise<boolean> {
    try {
      const response: Response = await fetch(
        new URL(HEALTH_PATH, this.#options.maildevUrl),
      );

      return response.ok;
    } catch {
      return false;
    }
  }

  public async waitForMail(query: MailQuery): Promise<Mail> {
    const deadline: number = Date.now() + this.#options.waitTimeoutMs;

    for (;;) {
      const [mail]: Mail[] = await this.findMails(query);

      if (mail !== undefined) {
        return mail;
      }

      if (Date.now() >= deadline) {
        throw new Error(
          `No mail to ${query.recipient}${this.#describeSubject(query)} arrived within ${this.#options.waitTimeoutMs.toString()} ms`,
        );
      }

      await setTimeout(this.#options.pollIntervalMs);
    }
  }

  #buildMailsUrl(query: MailQuery): URL {
    const url: URL = new URL(MAILS_PATH, this.#options.maildevUrl);

    url.searchParams.set(RECIPIENT_FILTER, query.recipient);

    if (query.subject !== undefined) {
      url.searchParams.set(SUBJECT_FILTER, query.subject);
    }

    return url;
  }

  async #deleteMail(id: string): Promise<void> {
    const response: Response = await fetch(
      new URL(
        `${MAILS_PATH}/${encodeURIComponent(id)}`,
        this.#options.maildevUrl,
      ),
      { method: 'DELETE' },
    );

    if (!response.ok) {
      throw new Error(
        `MailDev answered ${response.status.toString()} deleting mail ${id}`,
      );
    }
  }

  #describeSubject(query: MailQuery): string {
    return query.subject === undefined
      ? ''
      : ` with subject "${query.subject}"`;
  }
}
