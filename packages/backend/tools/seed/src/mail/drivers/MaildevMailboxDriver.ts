import { setTimeout } from 'node:timers/promises';

import { type Mail } from '../models/Mail.js';
import { type MaildevMailboxDriverOptions } from '../models/MaildevMailboxDriverOptions.js';
import { maildevMailsSchema } from '../schemas/maildevMailsSchema.js';

const HEALTH_PATH: string = '/api/healthz';
const MAILS_PATH: string = '/api/email';
const RECIPIENT_FILTER: string = 'to.address';

export class MaildevMailboxDriver {
  readonly #options: MaildevMailboxDriverOptions;

  constructor(options: MaildevMailboxDriverOptions) {
    this.#options = options;
  }

  public async assertReachable(): Promise<void> {
    try {
      await this.#request(new URL(HEALTH_PATH, this.#options.maildevUrl));
    } catch (error: unknown) {
      throw new Error('MailDev does not answer', { cause: error });
    }
  }

  public async deleteMailsTo(recipient: string): Promise<void> {
    for (const mail of await this.#findMailsTo(recipient)) {
      await this.#request(
        new URL(
          `${MAILS_PATH}/${encodeURIComponent(mail.id)}`,
          this.#options.maildevUrl,
        ),
        { method: 'DELETE' },
      );
    }
  }

  public async waitForMailTo(recipient: string): Promise<Mail> {
    const deadline: number = Date.now() + this.#options.waitTimeoutMs;

    for (;;) {
      const [mail]: Mail[] = await this.#findMailsTo(recipient);

      if (mail !== undefined) {
        return mail;
      }

      if (Date.now() >= deadline) {
        throw new Error(
          `No mail to ${recipient} arrived within ${this.#options.waitTimeoutMs.toString()} ms`,
        );
      }

      await setTimeout(this.#options.pollIntervalMs);
    }
  }

  async #findMailsTo(recipient: string): Promise<Mail[]> {
    const url: URL = new URL(MAILS_PATH, this.#options.maildevUrl);

    url.searchParams.set(RECIPIENT_FILTER, recipient);

    const response: Response = await this.#request(url);

    return maildevMailsSchema.parse(await response.json());
  }

  async #request(url: URL, init?: RequestInit): Promise<Response> {
    const response: Response = await fetch(url, init);

    if (!response.ok) {
      throw new Error(
        `MailDev answered ${response.status.toString()} to ${init?.method ?? 'GET'} ${url.pathname}`,
      );
    }

    return response;
  }
}
