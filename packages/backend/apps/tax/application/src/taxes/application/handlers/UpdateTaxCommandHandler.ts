import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidTaxRelations } from '../../domain/calculations/areValidTaxRelations.js';
import { normalizeTaxRelations } from '../../domain/calculations/normalizeTaxRelations.js';
import { type Tax } from '../../domain/models/Tax.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { UpdateTaxCommand } from '../models/UpdateTaxCommand.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../ports/TaxPersistenceOutputPort.js';
import { TaxReferenceChecker } from '../services/TaxReferenceChecker.js';

@CommandHandler({
  command: UpdateTaxCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateTaxCommandHandler implements CqrsCommandHandler<UpdateTaxCommand> {
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;
  readonly #taxReferenceChecker: TaxReferenceChecker;

  constructor(
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
    @inject(TaxReferenceChecker)
    taxReferenceChecker: TaxReferenceChecker,
  ) {
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
    this.#taxReferenceChecker = taxReferenceChecker;
  }

  public async handle(command: UpdateTaxCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new TaxNotFoundError();
    }

    if (command.name !== undefined && !isValidName(command.name)) {
      throw new TaxInvalidError();
    }

    if (command.taxZoneId !== undefined) {
      this.#taxReferenceChecker.checkTaxZoneIds([command.taxZoneId]);
    }

    await this.#taxPersistenceOutputPort.update(
      new UpdateTaxCommand({
        effect: command.effect,
        id: command.id.toLowerCase(),
        isNeverIncluded: command.isNeverIncluded,
        name: command.name,
        place: command.place,
        relations:
          command.relations === undefined
            ? undefined
            : await this.#checkRelations(command, command.relations),
        rounding: command.rounding,
        storeId: command.storeId.toLowerCase(),
        taxZoneId: command.taxZoneId?.toLowerCase(),
      }),
    );
  }

  async #checkRelations(
    command: UpdateTaxCommand,
    relations: readonly TaxRelation[],
  ): Promise<TaxRelation[]> {
    const tax: Tax | null = await this.#taxPersistenceOutputPort.findOne(
      new TaxFindQuery({
        filters: { ids: [command.id], storeIds: [command.storeId] },
      }),
    );

    if (tax === null) {
      throw new TaxNotFoundError();
    }

    if (!areValidTaxRelations(relations, tax.scope)) {
      throw new TaxInvalidError();
    }

    const normalizedRelations: TaxRelation[] = normalizeTaxRelations(relations);

    await this.#taxReferenceChecker.checkRelations(
      command.storeId,
      normalizedRelations,
    );

    return normalizedRelations;
  }
}
