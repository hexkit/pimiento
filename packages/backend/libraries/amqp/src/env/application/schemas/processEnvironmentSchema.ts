import { z } from 'zod';

import { type AmqpUrl } from '../models/AmqpUrl.js';
import { type Environment } from '../models/Environment.js';

const AMQP_URL_ERROR: string =
  'expected an amqp or amqps URL with an ASCII user and password, a host, and a virtual host';

const AMQP_PROTOCOL: string = 'amqp:';
const AMQPS_PROTOCOL: string = 'amqps:';
const AMQP_DEFAULT_PORT: number = 5672;
const AMQPS_DEFAULT_PORT: number = 5671;
const IP_LITERAL_HOSTNAME_PATTERN: RegExp = /^\[(.*)\]$/;
const NON_ASCII_PATTERN: RegExp = /[\u0080-\uFFFF]/;
const PATH_SEPARATOR: string = '/';
const PERCENT_ENCODING_MARKER: string = '%';
const QUERY_OR_FRAGMENT_DELIMITER_PATTERN: RegExp = /[?#]/;
const RAW_PATH_PATTERN: RegExp = /^[^:]*:\/\/[^/]*([^\t\n\r]*)$/;

const DEFAULT_PORTS: ReadonlyMap<string, number> = new Map([
  [AMQP_PROTOCOL, AMQP_DEFAULT_PORT],
  [AMQPS_PROTOCOL, AMQPS_DEFAULT_PORT],
]);

function decodeComponent(component: string): string | undefined {
  try {
    return decodeURIComponent(component);
  } catch {
    return undefined;
  }
}

function isSaslPlainCredential(
  credential: string | undefined,
): credential is string {
  return (
    credential !== undefined &&
    credential !== '' &&
    !NON_ASCII_PATTERN.test(credential)
  );
}

function parseVirtualHost(value: string): string | undefined {
  const rawPath: string | undefined = RAW_PATH_PATTERN.exec(value)?.[1];

  if (rawPath === undefined) {
    return undefined;
  }

  const [empty, segment, ...rest]: string[] = rawPath.split(PATH_SEPARATOR);

  if (
    empty !== '' ||
    segment === undefined ||
    segment === '' ||
    rest.length > 0
  ) {
    return undefined;
  }

  return decodeComponent(segment);
}

function unwrapIpLiteral(hostname: string): string {
  return IP_LITERAL_HOSTNAME_PATTERN.exec(hostname)?.[1] ?? hostname;
}

function parseAmqpUrl(value: string): AmqpUrl | undefined {
  const url: URL | null = URL.parse(value);

  const defaultPort: number | undefined =
    url === null ? undefined : DEFAULT_PORTS.get(url.protocol);

  if (
    url === null ||
    defaultPort === undefined ||
    url.hostname === '' ||
    url.hostname.includes(PERCENT_ENCODING_MARKER) ||
    QUERY_OR_FRAGMENT_DELIMITER_PATTERN.test(value)
  ) {
    return undefined;
  }

  const username: string | undefined = decodeComponent(url.username);
  const password: string | undefined = decodeComponent(url.password);
  const virtualHost: string | undefined = parseVirtualHost(value);

  if (
    !isSaslPlainCredential(username) ||
    !isSaslPlainCredential(password) ||
    virtualHost === undefined ||
    virtualHost === ''
  ) {
    return undefined;
  }

  return {
    host: unwrapIpLiteral(url.hostname),
    password,
    port: url.port === '' ? defaultPort : Number(url.port),
    tls: url.protocol === AMQPS_PROTOCOL,
    username,
    virtualHost,
  };
}

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_AMQP_URL: z
    .string({ error: AMQP_URL_ERROR })
    .transform((value: string, context: z.RefinementCtx<string>): AmqpUrl => {
      const amqpUrl: AmqpUrl | undefined = parseAmqpUrl(value);

      if (amqpUrl === undefined) {
        context.addIssue({ code: 'custom', message: AMQP_URL_ERROR });

        return z.NEVER;
      }

      return amqpUrl;
    }),
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      url: processEnvironment.PIMIENTO_AMQP_URL,
    }),
  );
