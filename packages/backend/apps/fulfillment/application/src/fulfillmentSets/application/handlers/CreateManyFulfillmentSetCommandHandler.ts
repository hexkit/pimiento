import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type StoreDirectoryOutputPort,
  storeDirectoryOutputPortIdentifier,
} from '../../../storeDirectory/application/ports/StoreDirectoryOutputPort.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../../../storeEntityRefs/application/ports/StoreEntityRefPersistenceOutputPort.js';
import { StoreEntityRefService } from '../../../storeEntityRefs/domain/services/StoreEntityRefService.js';
import { type CreateFulfillmentSetCommand } from '../models/CreateFulfillmentSetCommand.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyFulfillmentSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyFulfillmentSetCommandHandler implements CqrsCommandHandler<CreateManyFulfillmentSetCommand> {
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;
  readonly #storeDirectoryOutputPort: StoreDirectoryOutputPort;
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
    @inject(storeDirectoryOutputPortIdentifier)
    storeDirectoryOutputPort: StoreDirectoryOutputPort,
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
    this.#storeDirectoryOutputPort = storeDirectoryOutputPort;
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
  }

  public async handle(command: CreateManyFulfillmentSetCommand): Promise<void> {
    if (command.fulfillmentSets.length === 0) {
      return;
    }

    const fulfillmentSets: CreateFulfillmentSetCommand[] =
      command.fulfillmentSets.map(
        (
          fulfillmentSet: CreateFulfillmentSetCommand,
        ): CreateFulfillmentSetCommand => ({
          ...fulfillmentSet,
          storeId: this.#normalizeStoreId(fulfillmentSet.storeId),
        }),
      );

    await this.#resolveStoreEntityRefs([
      ...new Set(
        fulfillmentSets.map(
          (fulfillmentSet: CreateFulfillmentSetCommand): string =>
            fulfillmentSet.storeId,
        ),
      ),
    ]);

    await this.#fulfillmentSetPersistenceOutputPort.createMany(
      new CreateManyFulfillmentSetCommand(fulfillmentSets),
    );
  }

  #normalizeStoreId(storeId: string): string {
    const normalizedStoreId: string | undefined =
      this.#storeEntityRefService.normalizeId(storeId);

    if (normalizedStoreId === undefined) {
      throw new StoreNotFoundError();
    }

    return normalizedStoreId;
  }

  async #resolveStoreEntityRefs(storeIds: readonly string[]): Promise<void> {
    const referencedIds: string[] =
      await this.#storeEntityRefPersistenceOutputPort.findMany({
        filters: { ids: storeIds },
      });
    const unreferencedIds: string[] = storeIds.filter(
      (storeId: string): boolean => !referencedIds.includes(storeId),
    );

    if (unreferencedIds.length === 0) {
      return;
    }

    const existingIds: string[] =
      await this.#storeDirectoryOutputPort.findExisting(unreferencedIds);

    this.#assertAllIncluded(unreferencedIds, existingIds);

    const addedIds: string[] =
      await this.#storeEntityRefPersistenceOutputPort.add(unreferencedIds);

    this.#assertAllIncluded(unreferencedIds, addedIds);
  }

  #assertAllIncluded(
    storeIds: readonly string[],
    foundIds: readonly string[],
  ): void {
    if (
      storeIds.some((storeId: string): boolean => !foundIds.includes(storeId))
    ) {
      throw new StoreNotFoundError();
    }
  }
}
