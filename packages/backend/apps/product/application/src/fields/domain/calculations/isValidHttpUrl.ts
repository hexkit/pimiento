const HTTP_URL_PATTERN: RegExp = /^https?:\/\/[^\s]+$/;
const MAXIMUM_URL_LENGTH: number = 2048;

export function isValidHttpUrl(url: string): boolean {
  return (
    url.length <= MAXIMUM_URL_LENGTH &&
    HTTP_URL_PATTERN.test(url) &&
    !url.includes('\0')
  );
}
