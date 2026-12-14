import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { EmailVerificationService } from '../../domain/services/EmailVerificationService.js';
import { UserService } from '../../domain/services/UserService.js';
import { EmailAlreadyVerifiedError } from '../models/EmailAlreadyVerifiedError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: IssueEmailVerificationCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class IssueEmailVerificationCommandHandler {
  readonly #emailVerificationService: EmailVerificationService =
    new EmailVerificationService();
  readonly #userService: UserService = new UserService();

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(command: IssueEmailVerificationCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    const user: UserWithEmailVerification | null =
      await this.userPersistenceOutputPort.findById(command.userId);

    if (user === null) {
      throw new UserNotFoundError();
    }

    if (user.emailVerified) {
      throw new EmailAlreadyVerifiedError();
    }

    await this.userPersistenceOutputPort.replaceEmailVerificationToken(
      user.id,
      this.#emailVerificationService.hashToken(command.token),
      this.#emailVerificationService.expiresAtFrom(new Date()),
    );
  }
}
