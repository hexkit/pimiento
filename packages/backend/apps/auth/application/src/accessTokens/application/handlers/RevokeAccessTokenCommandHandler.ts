import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { AccessTokenService } from '../../domain/services/AccessTokenService.js';
import { RevokeAccessTokenCommand } from '../models/RevokeAccessTokenCommand.js';
import {
  type AccessTokenPersistenceOutputPort,
  accessTokenPersistenceOutputPortIdentifier,
} from '../ports/AccessTokenPersistenceOutputPort.js';

@CommandHandler({
  command: RevokeAccessTokenCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RevokeAccessTokenCommandHandler {
  readonly #accessTokenService: AccessTokenService = new AccessTokenService();
  readonly #accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort;

  constructor(
    @inject(accessTokenPersistenceOutputPortIdentifier)
    accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort,
  ) {
    this.#accessTokenPersistenceOutputPort = accessTokenPersistenceOutputPort;
  }

  public async handle(command: RevokeAccessTokenCommand): Promise<void> {
    if (!this.#accessTokenService.isWellFormedToken(command.token)) {
      return;
    }

    await this.#accessTokenPersistenceOutputPort.revoke(
      this.#accessTokenService.hashToken(command.token),
    );
  }
}
