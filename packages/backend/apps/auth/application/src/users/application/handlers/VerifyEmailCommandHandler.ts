import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { EmailLinkTokenService } from '../../domain/services/EmailLinkTokenService.js';
import { EmailVerificationTokenInvalidError } from '../models/EmailVerificationTokenInvalidError.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: VerifyEmailCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class VerifyEmailCommandHandler {
  readonly #emailLinkTokenService: EmailLinkTokenService =
    new EmailLinkTokenService();
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(command: VerifyEmailCommand): Promise<void> {
    if (!this.#emailLinkTokenService.isWellFormedToken(command.token)) {
      throw new EmailVerificationTokenInvalidError();
    }

    const verified: boolean = await this.#userPersistenceOutputPort.verifyEmail(
      this.#emailLinkTokenService.hashToken(command.token),
      new Date(),
    );

    if (!verified) {
      throw new EmailVerificationTokenInvalidError();
    }
  }
}
