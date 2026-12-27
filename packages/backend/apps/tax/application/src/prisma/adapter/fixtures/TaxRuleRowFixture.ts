import { randomUUID } from 'node:crypto';

import { type PrismaClient } from '../../../generated/prisma/client.js';

interface TaxRuleRowReferences {
  taxClassId?: string;
  taxRequirementId?: string;
  taxZoneId?: string;
}

export class TaxRuleRowFixture {
  readonly #prismaClient: PrismaClient;

  constructor(prismaClient: PrismaClient) {
    this.#prismaClient = prismaClient;
  }

  public async create(
    storeId: string,
    references: TaxRuleRowReferences,
  ): Promise<void> {
    const taxId: string = randomUUID();
    const taxRuleId: string = randomUUID();
    const taxZoneId: string = randomUUID();

    await this.#prismaClient.taxZone.create({
      data: { id: taxZoneId, name: 'row fixture', store_id: storeId },
    });
    await this.#prismaClient.tax.create({
      data: {
        effect: 'charge',
        id: taxId,
        is_never_included: false,
        name: 'row fixture',
        place: 'destination',
        rounding_level: 'line',
        rounding_mode: 'half_up',
        scope: 'line',
        store_id: storeId,
        tax_zone_id: taxZoneId,
      },
    });
    await this.#prismaClient.taxRule.create({
      data: {
        conditions: [],
        id: taxRuleId,
        name: 'row fixture',
        rank: 1,
        store_id: storeId,
        tax_id: taxId,
        treatment: { type: 'follow_items' },
      },
    });

    if (references.taxClassId !== undefined) {
      await this.#prismaClient.taxRuleTaxClass.create({
        data: {
          position: 0,
          store_id: storeId,
          tax_class_id: references.taxClassId,
          tax_rule_id: taxRuleId,
        },
      });
    }

    if (references.taxRequirementId !== undefined) {
      await this.#prismaClient.taxRuleTaxRequirement.create({
        data: {
          position: 0,
          store_id: storeId,
          tax_requirement_id: references.taxRequirementId,
          tax_rule_id: taxRuleId,
        },
      });
    }

    if (references.taxZoneId !== undefined) {
      await this.#prismaClient.taxRuleTaxZone.create({
        data: {
          store_id: storeId,
          tax_rule_id: taxRuleId,
          tax_zone_id: references.taxZoneId,
        },
      });
    }
  }
}
