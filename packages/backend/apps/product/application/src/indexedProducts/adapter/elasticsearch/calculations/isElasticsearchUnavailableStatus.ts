const TOO_MANY_REQUESTS_STATUS_CODE: number = 429;
const BAD_GATEWAY_STATUS_CODE: number = 502;
const SERVICE_UNAVAILABLE_STATUS_CODE: number = 503;
const GATEWAY_TIMEOUT_STATUS_CODE: number = 504;

const UNAVAILABLE_STATUS_CODES: ReadonlySet<number | undefined> = new Set([
  TOO_MANY_REQUESTS_STATUS_CODE,
  BAD_GATEWAY_STATUS_CODE,
  SERVICE_UNAVAILABLE_STATUS_CODE,
  GATEWAY_TIMEOUT_STATUS_CODE,
]);

export function isElasticsearchUnavailableStatus(
  status: number | undefined,
): boolean {
  return UNAVAILABLE_STATUS_CODES.has(status);
}
