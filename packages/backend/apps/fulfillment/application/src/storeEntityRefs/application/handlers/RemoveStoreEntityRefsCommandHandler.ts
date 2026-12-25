import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { ShippingProfileFindQuery } from '../../../shippingProfiles/application/models/ShippingProfileFindQuery.js';
import {
  type ShippingProfileEventOutputPort,
  shippingProfileEventOutputPortIdentifier,
} from '../../../shippingProfiles/application/ports/ShippingProfileEventOutputPort.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { type ShippingProfile } from '../../../shippingProfiles/domain/models/ShippingProfile.js';
import { StoreEntityRefService } from '../../domain/services/StoreEntityRefService.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../ports/StoreEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: RemoveStoreEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveStoreEntityRefsCommandHandler implements CqrsCommandHandler<RemoveStoreEntityRefsCommand> {
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;
  readonly #shippingProfileEventOutputPort: ShippingProfileEventOutputPort;
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;

  constructor(
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
    @inject(shippingProfileEventOutputPortIdentifier)
    shippingProfileEventOutputPort: ShippingProfileEventOutputPort,
  ) {
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
    this.#shippingProfileEventOutputPort = shippingProfileEventOutputPort;
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
  }

  public async handle(command: RemoveStoreEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#storeEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    const shippingProfileIds: string[] =
      await this.#findShippingProfileIds(ids);

    await this.#shippingOptionRemovalService.removeMany({
      storeIds: ids,
    });

    await this.#storeEntityRefPersistenceOutputPort.remove(ids);

    if (shippingProfileIds.length > 0) {
      await this.#shippingProfileEventOutputPort.publishDeleted(
        shippingProfileIds,
      );
    }
  }

  async #findShippingProfileIds(storeIds: string[]): Promise<string[]> {
    const shippingProfiles: ShippingProfile[] =
      await this.#shippingProfilePersistenceOutputPort.findMany(
        new ShippingProfileFindQuery({ filters: { storeIds } }),
      );

    return shippingProfiles.map(
      (shippingProfile: ShippingProfile): string => shippingProfile.id,
    );
  }
}
