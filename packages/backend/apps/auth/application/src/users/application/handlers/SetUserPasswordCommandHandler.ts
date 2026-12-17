import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserService } from '../../domain/services/UserService.js';
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../ports/PasswordHasherOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: SetUserPasswordCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class SetUserPasswordCommandHandler {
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

  public async handle(command: SetUserPasswordCommand): Promise<void> {
    if (!this.#userService.isValidId(command.userId)) {
      throw new UserNotFoundError();
    }

    const password: string = this.#userService.normalizePassword(
      command.password,
    );

    if (!this.#userService.isValidPassword(password)) {
      throw new UserInvalidError();
    }

    const passwordHash: string =
      await this.#passwordHasherOutputPort.hash(password);

    await this.#userPersistenceOutputPort.setPassword(
      command.userId,
      passwordHash,
    );
  }
}
