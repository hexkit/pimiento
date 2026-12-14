import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { EmailVerificationService } from '../../domain/services/EmailVerificationService.js';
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
  readonly #emailVerificationService: EmailVerificationService =
    new EmailVerificationService();

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(command: VerifyEmailCommand): Promise<void> {
    if (!this.#emailVerificationService.isWellFormedToken(command.token)) {
      throw new EmailVerificationTokenInvalidError();
    }

    const verified: boolean = await this.userPersistenceOutputPort.verifyEmail(
      this.#emailVerificationService.hashToken(command.token),
      new Date(),
    );

    if (!verified) {
      throw new EmailVerificationTokenInvalidError();
    }
  }
}
