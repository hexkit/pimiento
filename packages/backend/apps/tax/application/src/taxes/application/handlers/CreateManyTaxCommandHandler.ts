import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { areValidTaxRelations } from '../../domain/calculations/areValidTaxRelations.js';
import { normalizeTaxRelations } from '../../domain/calculations/normalizeTaxRelations.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { CreateManyTaxCommand } from '../models/CreateManyTaxCommand.js';
import { type CreateTaxCommand } from '../models/CreateTaxCommand.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../ports/TaxPersistenceOutputPort.js';
import { TaxReferenceChecker } from '../services/TaxReferenceChecker.js';

@CommandHandler({
  command: CreateManyTaxCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyTaxCommandHandler implements CqrsCommandHandler<CreateManyTaxCommand> {
  readonly #storeReferenceResolver: StoreReferenceResolver;
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;
  readonly #taxReferenceChecker: TaxReferenceChecker;

  constructor(
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
    @inject(TaxReferenceChecker)
    taxReferenceChecker: TaxReferenceChecker,
  ) {
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
    this.#taxReferenceChecker = taxReferenceChecker;
  }

  public async handle(command: CreateManyTaxCommand): Promise<void> {
    if (command.taxes.length === 0) {
      return;
    }

    if (
      !command.taxes.every(
        (tax: CreateTaxCommand): boolean =>
          isValidName(tax.name) &&
          areValidTaxRelations(tax.relations, tax.scope),
      )
    ) {
      throw new TaxInvalidError();
    }

    const storeId: string = await this.#storeReferenceResolver.resolve(
      command.storeId,
    );
    const taxes: CreateTaxCommand[] = command.taxes.map(
      (tax: CreateTaxCommand): CreateTaxCommand => ({
        ...tax,
        relations: normalizeTaxRelations(tax.relations),
        taxZoneId: tax.taxZoneId.toLowerCase(),
      }),
    );

    this.#taxReferenceChecker.checkTaxZoneIds(
      taxes.map((tax: CreateTaxCommand): string => tax.taxZoneId),
    );
    await this.#taxReferenceChecker.checkRelations(
      storeId,
      taxes.flatMap(
        (tax: CreateTaxCommand): readonly TaxRelation[] => tax.relations,
      ),
    );

    await this.#taxPersistenceOutputPort.createMany(
      new CreateManyTaxCommand({ storeId, taxes }),
    );
  }
}
