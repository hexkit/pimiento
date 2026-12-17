import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { EmailLinkTokenService } from '../../domain/services/EmailLinkTokenService.js';
import { UserService } from '../../domain/services/UserService.js';
import { IssuePasswordResetCommand } from '../models/IssuePasswordResetCommand.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: IssuePasswordResetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class IssuePasswordResetCommandHandler {
  readonly #emailLinkTokenService: EmailLinkTokenService =
    new EmailLinkTokenService();
  readonly #userService: UserService = new UserService();
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(command: IssuePasswordResetCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    await this.#userPersistenceOutputPort.replacePasswordResetToken(
      command.userId,
      this.#emailLinkTokenService.hashToken(command.token),
      this.#emailLinkTokenService.passwordResetExpiresAtFrom(new Date()),
    );
  }
}
