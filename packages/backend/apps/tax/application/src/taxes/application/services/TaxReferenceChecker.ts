import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { collectTaxZoneIds } from '../../../taxConditions/domain/calculations/collectTaxZoneIds.js';
import { TaxZoneNotFoundError } from '../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type Tax } from '../../domain/models/Tax.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { TaxScope } from '../../domain/models/TaxScope.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../ports/TaxPersistenceOutputPort.js';

@injectable()
export class TaxReferenceChecker {
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;

  constructor(
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
  ) {
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
  }

  public async checkRelations(
    storeId: string,
    relations: readonly TaxRelation[],
  ): Promise<void> {
    this.checkTaxZoneIds(
      relations.flatMap((relation: TaxRelation): string[] =>
        collectTaxZoneIds(relation.conditions),
      ),
    );

    const relatedTaxIds: string[] = [
      ...new Set(
        relations.map((relation: TaxRelation): string => relation.relatedTaxId),
      ),
    ];

    if (relatedTaxIds.length === 0) {
      return;
    }

    if (!relatedTaxIds.every(isUuid)) {
      throw new TaxNotFoundError();
    }

    const relatedTaxes: Tax[] = await this.#taxPersistenceOutputPort.findMany(
      new TaxFindQuery({
        filters: { ids: relatedTaxIds, storeIds: [storeId] },
      }),
    );

    if (relatedTaxes.length < relatedTaxIds.length) {
      throw new TaxNotFoundError();
    }

    if (relatedTaxes.some((tax: Tax): boolean => tax.scope !== TaxScope.line)) {
      throw new TaxInvalidError();
    }
  }

  public checkTaxZoneIds(taxZoneIds: readonly string[]): void {
    if (!taxZoneIds.every(isUuid)) {
      throw new TaxZoneNotFoundError();
    }
  }
}
