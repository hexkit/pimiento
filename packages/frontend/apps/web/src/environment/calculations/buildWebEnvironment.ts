import { type HttpApiForwarding } from '../../http/models/HttpApiForwarding.ts';
import { type WebEnvironment } from '../models/WebEnvironment.ts';
import { WebEnvironmentInvalidError } from '../models/WebEnvironmentInvalidError.ts';

export type WebProcessEnvironment = Readonly<
  Record<string, string | undefined>
>;

const FORWARDING_SECRET_VARIABLE: string =
  'PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET';
const TRUST_PROXY_HOPS_VARIABLE: string = 'PIMIENTO_WEB_TRUST_PROXY_HOPS';

const TRAILING_SLASHES: RegExp = /\/+$/;
const FORWARDING_SECRET_PATTERN: RegExp = /^[\x21-\x2B\x2D-\x7E]{32,}$/;
const DECIMAL_INTEGER_PATTERN: RegExp = /^\d+$/;
const MIN_TRUST_PROXY_HOPS: number = 1;
const MAX_TRUST_PROXY_HOPS: number = 10;

export function buildWebEnvironment(
  processEnvironment: WebProcessEnvironment,
): WebEnvironment {
  return {
    httpApiForwarding: readHttpApiForwarding(processEnvironment),
    httpApiUrl: readUrl(processEnvironment, 'PIMIENTO_WEB_HTTP_API_URL'),
    publicHttpApiUrl: readUrl(
      processEnvironment,
      'PIMIENTO_WEB_PUBLIC_HTTP_API_URL',
    ),
    redisUrl: readUrl(processEnvironment, 'PIMIENTO_WEB_REDIS_URL'),
  };
}

function readHttpApiForwarding(
  processEnvironment: WebProcessEnvironment,
): HttpApiForwarding | undefined {
  const secret: string =
    processEnvironment[FORWARDING_SECRET_VARIABLE]?.trim() ?? '';
  const trustProxyHops: string =
    processEnvironment[TRUST_PROXY_HOPS_VARIABLE]?.trim() ?? '';

  if (secret === '') {
    if (trustProxyHops !== '') {
      throw new WebEnvironmentInvalidError(
        FORWARDING_SECRET_VARIABLE,
        `set when ${TRUST_PROXY_HOPS_VARIABLE} is set`,
      );
    }

    return undefined;
  }

  if (!FORWARDING_SECRET_PATTERN.test(secret)) {
    throw new WebEnvironmentInvalidError(
      FORWARDING_SECRET_VARIABLE,
      'at least 32 visible ASCII characters other than a comma',
    );
  }

  return {
    secret,
    trustProxyHops: readTrustProxyHops(trustProxyHops),
  };
}

function readTrustProxyHops(value: string): number {
  const trustProxyHops: number = Number(value);

  if (
    !DECIMAL_INTEGER_PATTERN.test(value) ||
    trustProxyHops < MIN_TRUST_PROXY_HOPS ||
    trustProxyHops > MAX_TRUST_PROXY_HOPS
  ) {
    throw new WebEnvironmentInvalidError(
      TRUST_PROXY_HOPS_VARIABLE,
      `an integer from ${MIN_TRUST_PROXY_HOPS.toString()} through ${MAX_TRUST_PROXY_HOPS.toString()} when ${FORWARDING_SECRET_VARIABLE} is set`,
    );
  }

  return trustProxyHops;
}

function readUrl(
  processEnvironment: WebProcessEnvironment,
  variableName: string,
): string {
  const value: string | undefined = processEnvironment[variableName];

  if (value === undefined || !URL.canParse(value)) {
    throw new WebEnvironmentInvalidError(variableName, 'an absolute URL');
  }

  return value.replace(TRAILING_SLASHES, '');
}
