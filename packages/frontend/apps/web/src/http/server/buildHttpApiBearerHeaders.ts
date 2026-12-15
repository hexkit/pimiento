import 'server-only';

export function buildHttpApiBearerHeaders(
  accessToken: string,
): Readonly<Record<string, string>> {
  return {
    Authorization: `Bearer ${accessToken}`,
  };
}
