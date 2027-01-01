import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { UserNotFoundError } from '../../../userEntityRefs/application/models/UserNotFoundError.js';
import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import { UserEntityRefService } from '../../../userEntityRefs/domain/services/UserEntityRefService.js';
import {
  type UserDirectoryOutputPort,
  userDirectoryOutputPortIdentifier,
} from '../ports/UserDirectoryOutputPort.js';

interface UserOwned {
  userId: string;
}

@injectable()
export class UserReferenceResolver {
  readonly #userDirectoryOutputPort: UserDirectoryOutputPort;
  readonly #userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort;
  readonly #userEntityRefService: UserEntityRefService =
    new UserEntityRefService();

  constructor(
    @inject(userDirectoryOutputPortIdentifier)
    userDirectoryOutputPort: UserDirectoryOutputPort,
    @inject(userEntityRefPersistenceOutputPortIdentifier)
    userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort,
  ) {
    this.#userDirectoryOutputPort = userDirectoryOutputPort;
    this.#userEntityRefPersistenceOutputPort =
      userEntityRefPersistenceOutputPort;
  }

  public async resolve<TItem extends UserOwned>(
    items: readonly TItem[],
    deadline: Date,
  ): Promise<TItem[]> {
    const resolvedItems: TItem[] = items.map((item: TItem): TItem => ({
      ...item,
      userId: this.#normalizeUserId(item.userId),
    }));

    await this.#referenceUsers(
      [...new Set(resolvedItems.map((item: TItem): string => item.userId))],
      deadline,
    );

    return resolvedItems;
  }

  #normalizeUserId(userId: string): string {
    const normalizedUserId: string | undefined =
      this.#userEntityRefService.normalizeId(userId);

    if (normalizedUserId === undefined) {
      throw new UserNotFoundError();
    }

    return normalizedUserId;
  }

  async #referenceUsers(
    userIds: readonly string[],
    deadline: Date,
  ): Promise<void> {
    const referencedIds: string[] =
      await this.#userEntityRefPersistenceOutputPort.findMany({
        filters: { ids: userIds },
      });
    const unreferencedIds: string[] = userIds.filter(
      (userId: string): boolean => !referencedIds.includes(userId),
    );

    if (unreferencedIds.length === 0) {
      return;
    }

    const existingIds: string[] =
      await this.#userDirectoryOutputPort.findExisting(
        unreferencedIds,
        deadline,
      );

    this.#assertAllIncluded(unreferencedIds, existingIds);

    const addedIds: string[] =
      await this.#userEntityRefPersistenceOutputPort.add(unreferencedIds);

    this.#assertAllIncluded(unreferencedIds, addedIds);
  }

  #assertAllIncluded(
    userIds: readonly string[],
    foundIds: readonly string[],
  ): void {
    if (userIds.some((userId: string): boolean => !foundIds.includes(userId))) {
      throw new UserNotFoundError();
    }
  }
}
