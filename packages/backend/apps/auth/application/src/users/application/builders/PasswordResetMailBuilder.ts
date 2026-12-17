import { type Builder } from '@pimiento/backend-patterns';
import { inject, injectable } from 'inversify';

import { EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { escapeHtml } from '../calculations/escapeHtml.js';
import { type AccountMailContent } from '../models/AccountMailContent.js';

const SUBJECT: string = 'Reset your password';
const TOKEN_QUERY_PARAMETER: string = 'token';

@injectable()
export class PasswordResetMailBuilder implements Builder<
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
      html: `<p>Open the link below to choose a new password.</p>
<p><a href="${htmlLink}">${htmlLink}</a></p>
<p>The link expires in 1 hour. If you did not ask to reset your password, ignore this email and your password stays unchanged.</p>
`,
      subject: SUBJECT,
      text: `Open the link below to choose a new password.

${link}

The link expires in 1 hour. If you did not ask to reset your password, ignore this email and your password stays unchanged.
`,
    };
  }

  #buildLink(token: string): string {
    const url: URL = new URL(this.#environmentService.get().passwordResetUrl);

    url.searchParams.set(TOKEN_QUERY_PARAMETER, token);

    return url.toString();
  }
}
