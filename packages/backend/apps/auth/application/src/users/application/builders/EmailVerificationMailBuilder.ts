import { type Builder } from '@pimiento/backend-patterns';
import { inject, injectable } from 'inversify';

import { EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { escapeHtml } from '../calculations/escapeHtml.js';
import { type AccountMailContent } from '../models/AccountMailContent.js';

const SUBJECT: string = 'Verify your email address';
const TOKEN_QUERY_PARAMETER: string = 'token';

@injectable()
export class EmailVerificationMailBuilder implements Builder<
  AccountMailContent,
  [string]
> {
  readonly #environmentService: EnvironmentService;

  constructor(
    @inject(EnvironmentService)
    environmentService: EnvironmentService,
  ) {
    this.#environmentService = environmentService;
  }

  public build(token: string): AccountMailContent {
    const link: string = this.#buildLink(token);
    const htmlLink: string = escapeHtml(link);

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
      this.#environmentService.get().emailVerificationUrl,
    );

    url.searchParams.set(TOKEN_QUERY_PARAMETER, token);

    return url.toString();
  }
}
