import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserService } from '../../domain/services/UserService.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../ports/PasswordHasherOutputPort.js';
import {
  type UserEventOutputPort,
  userEventOutputPortIdentifier,
} from '../ports/UserEventOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: CreateUserWithPasswordCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateUserWithPasswordCommandHandler {
  readonly #userService: UserService = new UserService();
  readonly #passwordHasherOutputPort: PasswordHasherOutputPort;
  readonly #userEventOutputPort: UserEventOutputPort;
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(passwordHasherOutputPortIdentifier)
    passwordHasherOutputPort: PasswordHasherOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
    @inject(userEventOutputPortIdentifier)
    userEventOutputPort: UserEventOutputPort,
  ) {
    this.#passwordHasherOutputPort = passwordHasherOutputPort;
    this.#userEventOutputPort = userEventOutputPort;
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(command: CreateUserWithPasswordCommand): Promise<void> {
    const email: string = this.#userService.normalizeEmail(command.email);
    const password: string = this.#userService.normalizePassword(
      command.password,
    );
    const roles: readonly string[] = command.roles;

    if (
      !this.#userService.isValidEmail(email) ||
      !this.#userService.isValidPassword(password) ||
      !this.#userService.isValidRoles(roles)
    ) {
      throw new UserInvalidError();
    }

    const passwordHash: string =
      await this.#passwordHasherOutputPort.hash(password);

    await this.#userPersistenceOutputPort.createWithPassword({
      email,
      id: command.id,
      passwordHash,
      roles,
    });

    await this.#userEventOutputPort.publishCreated([command.id]);
  }
}
