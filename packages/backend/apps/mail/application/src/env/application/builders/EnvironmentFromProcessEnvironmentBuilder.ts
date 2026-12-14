import { domainToASCII } from 'node:url';

import { EmailAddressService } from '@pimiento/backend-email-address';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { MailService } from '../../../mails/domain/services/MailService.js';
import { type Environment } from '../models/Environment.js';
import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

const SMTP_PROTOCOLS: ReadonlySet<string> = new Set(['smtp:', 'smtps:']);
const IP_LITERAL_HOSTNAME_PATTERN: RegExp = /^\[.*\]$/;
const FORBIDDEN_HOSTNAME_CODE_POINT_PATTERN: RegExp =
  /[\p{Cc} #/:<>?@[\\\]^|]/u;

const INVALID_SMTP_URL_MESSAGE: string =
  'PIMIENTO_MAIL_SMTP_URL is invalid: expected an smtp or smtps URL with a host and no query or fragment';
const INVALID_FROM_ADDRESS_MESSAGE: string =
  'PIMIENTO_MAIL_FROM_ADDRESS is invalid: expected a single valid email address';
const INVALID_FROM_NAME_MESSAGE: string =
  'PIMIENTO_MAIL_FROM_NAME is invalid: expected 1 through 255 code points without control characters';

@injectable()
export class EnvironmentFromProcessEnvironmentBuilder implements Builder<
  Environment,
  [ProcessEnvironment]
> {
  readonly #emailAddressService: EmailAddressService =
    new EmailAddressService();
  readonly #mailService: MailService = new MailService();

  public build(processEnvironment: ProcessEnvironment): Environment {
    return {
      fromAddress: this.#buildFromAddress(
        processEnvironment.PIMIENTO_MAIL_FROM_ADDRESS,
      ),
      fromName: this.#buildFromName(processEnvironment.PIMIENTO_MAIL_FROM_NAME),
      smtpUrl: this.#buildSmtpUrl(processEnvironment.PIMIENTO_MAIL_SMTP_URL),
    };
  }

  #buildFromAddress(fromAddress: string | undefined): string {
    if (
      fromAddress === undefined ||
      !this.#emailAddressService.isValidAddress(fromAddress) ||
      !this.#emailAddressService.isCarriableAddress(fromAddress)
    ) {
      throw new EnvironmentInvalidError(INVALID_FROM_ADDRESS_MESSAGE);
    }

    return fromAddress;
  }

  #buildFromName(fromName: string | undefined): string {
    if (
      fromName === undefined ||
      !this.#mailService.isValidSenderName(fromName)
    ) {
      throw new EnvironmentInvalidError(INVALID_FROM_NAME_MESSAGE);
    }

    return fromName;
  }

  #buildSmtpUrl(smtpUrl: string | undefined): string {
    if (smtpUrl === undefined || !this.#isSmtpConnectionUrl(smtpUrl)) {
      throw new EnvironmentInvalidError(INVALID_SMTP_URL_MESSAGE);
    }

    return smtpUrl;
  }

  #decodeHostname(hostname: string): string | undefined {
    try {
      return decodeURIComponent(hostname);
    } catch {
      return undefined;
    }
  }

  #isSmtpConnectionUrl(smtpUrl: string): boolean {
    if (!URL.canParse(smtpUrl)) {
      return false;
    }

    const url: URL = new URL(smtpUrl);

    return (
      SMTP_PROTOCOLS.has(url.protocol) &&
      url.search === '' &&
      url.hash === '' &&
      this.#isTransportHostname(url.hostname)
    );
  }

  #isTransportHostname(hostname: string): boolean {
    if (IP_LITERAL_HOSTNAME_PATTERN.test(hostname)) {
      return true;
    }

    const decodedHostname: string | undefined = this.#decodeHostname(hostname);

    return (
      decodedHostname !== undefined &&
      !FORBIDDEN_HOSTNAME_CODE_POINT_PATTERN.test(decodedHostname) &&
      domainToASCII(decodedHostname) !== ''
    );
  }
}
