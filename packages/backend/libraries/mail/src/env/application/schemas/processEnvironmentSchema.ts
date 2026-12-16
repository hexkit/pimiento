import { domainToASCII } from 'node:url';

import { EmailAddressService } from '@pimiento/backend-email-address';
import { z } from 'zod';

import { MailService } from '../../../mails/domain/services/MailService.js';
import { type Environment } from '../models/Environment.js';

const SMTP_PROTOCOL_PATTERN: RegExp = /^smtps?$/;
const IP_LITERAL_HOSTNAME_PATTERN: RegExp = /^\[.*\]$/;
const FORBIDDEN_HOSTNAME_CODE_POINT_PATTERN: RegExp =
  /[\p{Cc} #/:<>?@[\\\]^|]/u;

const SMTP_URL_ERROR: string =
  'expected an smtp or smtps URL with a host and no query or fragment';
const FROM_ADDRESS_ERROR: string = 'expected a single valid email address';
const FROM_NAME_ERROR: string =
  'expected 1 through 255 code points without control characters';

const emailAddressService: EmailAddressService = new EmailAddressService();
const mailService: MailService = new MailService();

function decodeHostname(hostname: string): string | undefined {
  try {
    return decodeURIComponent(hostname);
  } catch {
    return undefined;
  }
}

function isTransportHostname(hostname: string): boolean {
  if (IP_LITERAL_HOSTNAME_PATTERN.test(hostname)) {
    return true;
  }

  const decodedHostname: string | undefined = decodeHostname(hostname);

  return (
    decodedHostname !== undefined &&
    !FORBIDDEN_HOSTNAME_CODE_POINT_PATTERN.test(decodedHostname) &&
    domainToASCII(decodedHostname) !== ''
  );
}

function isSmtpConnectionUrl(smtpUrl: string): boolean {
  const url: URL = new URL(smtpUrl);

  return (
    url.search === '' && url.hash === '' && isTransportHostname(url.hostname)
  );
}

function isCarriableAddress(fromAddress: string): boolean {
  return (
    emailAddressService.isValidAddress(fromAddress) &&
    emailAddressService.isCarriableAddress(fromAddress)
  );
}

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_MAIL_FROM_ADDRESS: z
    .string({ error: FROM_ADDRESS_ERROR })
    .refine(isCarriableAddress, { error: FROM_ADDRESS_ERROR }),
  PIMIENTO_MAIL_FROM_NAME: z
    .string({ error: FROM_NAME_ERROR })
    .refine(
      (fromName: string): boolean => mailService.isValidSenderName(fromName),
      {
        error: FROM_NAME_ERROR,
      },
    ),
  PIMIENTO_MAIL_SMTP_URL: z
    .url({
      abort: true,
      error: SMTP_URL_ERROR,
      protocol: SMTP_PROTOCOL_PATTERN,
    })
    .refine(isSmtpConnectionUrl, { error: SMTP_URL_ERROR }),
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      fromAddress: processEnvironment.PIMIENTO_MAIL_FROM_ADDRESS,
      fromName: processEnvironment.PIMIENTO_MAIL_FROM_NAME,
      smtpUrl: processEnvironment.PIMIENTO_MAIL_SMTP_URL,
    }),
  );
