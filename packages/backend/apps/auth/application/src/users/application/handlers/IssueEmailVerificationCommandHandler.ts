import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { EmailLinkTokenService } from '../../domain/services/EmailLinkTokenService.js';
import { UserService } from '../../domain/services/UserService.js';
import { EmailAlreadyVerifiedError } from '../models/EmailAlreadyVerifiedError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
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

  public async handle(command: IssueEmailVerificationCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    const user: UserWithEmailVerification | null =
      await this.#userPersistenceOutputPort.findOne(
        new UserFindQuery({ filters: { ids: [command.userId] } }),
      );

    if (user === null) {
      throw new UserNotFoundError();
    }

    if (user.emailVerified) {
      throw new EmailAlreadyVerifiedError();
    }

    await this.#userPersistenceOutputPort.replaceEmailVerificationToken(
      user.id,
      this.#emailLinkTokenService.hashToken(command.token),
      this.#emailLinkTokenService.verificationExpiresAtFrom(new Date()),
    );
  }
}
