import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { TaxRequirementActor } from '../../domain/models/TaxRequirementActor.js';
import { TaxRequirementScope } from '../../domain/models/TaxRequirementScope.js';

export class TaxRequirementFixtures {
  public static get another(): TaxRequirement {
    return {
      ...TaxRequirementFixtures.any,
      id: 'd1000000-0000-4000-8000-000000000002',
      name: 'Valid VAT number',
      scope: TaxRequirementScope.order,
      steps: [],
    };
  }

  public static get any(): TaxRequirement {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'd1000000-0000-4000-8000-000000000001',
      name: 'Recognition of reduced mobility',
      scope: TaxRequirementScope.line,
      steps: [
        {
          actor: TaxRequirementActor.buyer,
          instructions: 'Before the vehicle is delivered',
          name: 'Request the recognition',
        },
        {
          actor: TaxRequirementActor.authority,
          instructions: null,
          name: 'Issue the resolution',
        },
      ],
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
    };
  }
}
