import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../ports/OAuthIdTokenOutputPort.js';
import {
  type OAuthNonceOutputPort,
  oauthNonceOutputPortIdentifier,
} from '../ports/OAuthNonceOutputPort.js';

@CommandHandler({
  command: ConsumeOAuthNonceCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class ConsumeOAuthNonceCommandHandler {
  readonly #oauthIdTokenOutputPort: OAuthIdTokenOutputPort;
  readonly #oauthNonceOutputPort: OAuthNonceOutputPort;

  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(oauthNonceOutputPortIdentifier)
    oauthNonceOutputPort: OAuthNonceOutputPort,
  ) {
    this.#oauthIdTokenOutputPort = oauthIdTokenOutputPort;
    this.#oauthNonceOutputPort = oauthNonceOutputPort;
  }

  public async handle(command: ConsumeOAuthNonceCommand): Promise<void> {
    const claims: OAuthIdTokenClaims =
      await this.#oauthIdTokenOutputPort.verify(command.idToken);

    if (claims.nonce !== command.nonce) {
      throw new OAuthProviderError('ID token nonce does not match');
    }

    const isFirstUse: boolean = await this.#oauthNonceOutputPort.consume(
      claims.issuer,
      command.nonce,
      claims.expiresAt,
    );

    if (!isFirstUse) {
      throw new OAuthProviderError('ID token nonce was already used');
    }
  }
}
