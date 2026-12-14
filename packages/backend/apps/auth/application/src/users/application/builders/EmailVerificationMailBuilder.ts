import { type Builder } from '@pimiento/backend-patterns';
import { inject, injectable } from 'inversify';

import { EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { type EmailVerificationMailContent } from '../models/EmailVerificationMailContent.js';

const SUBJECT: string = 'Verify your email address';
const TOKEN_QUERY_PARAMETER: string = 'token';

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '"': '&quot;',
  '&': '&amp;',
  "'": '&#39;',
  '<': '&lt;',
  '>': '&gt;',
};
const HTML_SPECIAL_CHARACTERS: RegExp = /["&'<>]/g;

@injectable()
export class EmailVerificationMailBuilder implements Builder<
  EmailVerificationMailContent,
  [string]
> {
  constructor(
    @inject(EnvironmentService)
    private readonly environmentService: EnvironmentService,
  ) {}

  public build(token: string): EmailVerificationMailContent {
    const link: string = this.#buildLink(token);
    const htmlLink: string = this.#escapeHtml(link);

    return {
      html: `<p>Open the link below to verify your email address.</p>
<p><a href="${htmlLink}">${htmlLink}</a></p>
<p>The link expires in 24 hours. If you did not sign up, ignore this email.</p>
`,
      subject: SUBJECT,
      text: `Open the link below to verify your email address.

${link}

The link expires in 24 hours. If you did not sign up, ignore this email.
`,
    };
  }

  #buildLink(token: string): string {
    const url: URL = new URL(
      this.environmentService.get().emailVerificationUrl,
    );

    url.searchParams.set(TOKEN_QUERY_PARAMETER, token);

    return url.toString();
  }

  #escapeHtml(value: string): string {
    return value.replaceAll(
      HTML_SPECIAL_CHARACTERS,
      (character: string): string => HTML_ESCAPES[character] ?? character,
    );
  }
}
