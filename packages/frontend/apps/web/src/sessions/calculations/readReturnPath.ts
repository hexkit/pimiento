const ANY_ORIGIN: string = 'http://storefront.invalid';

export function readReturnPath(
  value: string | string[] | null | undefined,
): string | undefined {
  if (
    typeof value !== 'string' ||
    !startsWithOneSlash(value) ||
    !URL.canParse(value, ANY_ORIGIN)
  ) {
    return undefined;
  }

  const url: URL = new URL(value, ANY_ORIGIN);
  const path: string = `${url.pathname}${url.search}${url.hash}`;

  return url.origin === ANY_ORIGIN && startsWithOneSlash(path)
    ? path
    : undefined;
}

function startsWithOneSlash(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//');
}
