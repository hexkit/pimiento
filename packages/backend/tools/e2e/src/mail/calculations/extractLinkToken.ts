import { type Mail } from '../models/Mail.js';

const LINK_PATTERN: RegExp = /https?:\/\/\S+/g;
const TOKEN_QUERY_PARAMETER: string = 'token';

function readToken(link: string): string | null {
  return URL.parse(link)?.searchParams.get(TOKEN_QUERY_PARAMETER) ?? null;
}

export function extractLinkToken(mail: Mail): string {
  for (const [link] of mail.text.matchAll(LINK_PATTERN)) {
    const token: string | null = readToken(link);

    if (token !== null && token !== '') {
      return token;
    }
  }

  throw new Error(
    `Mail "${mail.subject}" to ${mail.recipients.join(', ')} has no link with a token`,
  );
}
