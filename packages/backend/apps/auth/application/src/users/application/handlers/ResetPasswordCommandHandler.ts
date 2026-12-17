import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { EmailLinkTokenService } from '../../domain/services/EmailLinkTokenService.js';
import { UserService } from '../../domain/services/UserService.js';
import { PasswordResetTokenInvalidError } from '../models/PasswordResetTokenInvalidError.js';
import { ResetPasswordCommand } from '../models/ResetPasswordCommand.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../ports/PasswordHasherOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: ResetPasswordCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class ResetPasswordCommandHandler {
  readonly #emailLinkTokenService: EmailLinkTokenService =
    new EmailLinkTokenService();
  readonly #userService: UserService = new UserService();
  readonly #passwordHasherOutputPort: PasswordHasherOutputPort;
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(passwordHasherOutputPortIdentifier)
    passwordHasherOutputPort: PasswordHasherOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#passwordHasherOutputPort = passwordHasherOutputPort;
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(command: ResetPasswordCommand): Promise<void> {
    if (!this.#emailLinkTokenService.isWellFormedToken(command.token)) {
      throw new PasswordResetTokenInvalidError();
    }

    const password: string = this.#userService.normalizePassword(
      command.password,
    );

    if (!this.#userService.isValidPassword(password)) {
      throw new UserInvalidError();
    }

    const passwordHash: string =
      await this.#passwordHasherOutputPort.hash(password);

    const reset: boolean = await this.#userPersistenceOutputPort.resetPassword(
      this.#emailLinkTokenService.hashToken(command.token),
      passwordHash,
      new Date(),
    );

    if (!reset) {
      throw new PasswordResetTokenInvalidError();
    }
  }
}
