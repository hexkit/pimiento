import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { AccessTokenService } from '../../domain/services/AccessTokenService.js';
import { IssueAccessTokenCommand } from '../models/IssueAccessTokenCommand.js';
import {
  type AccessTokenPersistenceOutputPort,
  accessTokenPersistenceOutputPortIdentifier,
} from '../ports/AccessTokenPersistenceOutputPort.js';

@CommandHandler({
  command: IssueAccessTokenCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class IssueAccessTokenCommandHandler {
  readonly #accessTokenService: AccessTokenService = new AccessTokenService();

  constructor(
    @inject(accessTokenPersistenceOutputPortIdentifier)
    private readonly accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort,
  ) {}

  public async handle(command: IssueAccessTokenCommand): Promise<void> {
    await this.accessTokenPersistenceOutputPort.issue(
      this.#accessTokenService.hashToken(command.token),
      {
        credentialVersion: command.credentialVersion,
        userId: command.userId,
      },
      command.expiresAt,
    );
  }
}
