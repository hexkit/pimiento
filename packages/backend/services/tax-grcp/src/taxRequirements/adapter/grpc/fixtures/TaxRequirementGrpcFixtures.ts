import {
  type TaxRequirement,
  TaxRequirementActor,
  TaxRequirementScope,
  type TaxRequirementToCreate,
} from '@pimiento/backend-tax-application';
import {
  type CreateTaxRequirement,
  TaxRequirementActor as TaxRequirementActorMessage,
  type TaxRequirement as TaxRequirementMessage,
  TaxRequirementScope as TaxRequirementScopeMessage,
} from '@pimiento/backend-tax-grpc';

export class TaxRequirementGrpcFixtures {
  public static get taxRequirement(): TaxRequirement {
    return {
      ...TaxRequirementGrpcFixtures.taxRequirementToCreate,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c3000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxRequirementMessage(): TaxRequirementMessage {
    return {
      ...TaxRequirementGrpcFixtures.createTaxRequirement,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c3000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxRequirementToCreate(): TaxRequirementToCreate {
    return {
      name: 'Reduced mobility recognition',
      scope: TaxRequirementScope.line,
      steps: [
        {
          actor: TaxRequirementActor.authority,
          instructions: 'Form 04',
          name: 'Recognition',
        },
      ],
    };
  }

  public static get createTaxRequirement(): CreateTaxRequirement {
    return {
      name: 'Reduced mobility recognition',
      scope: TaxRequirementScopeMessage.TAX_REQUIREMENT_SCOPE_LINE,
      steps: [
        {
          actor: TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_AUTHORITY,
          instructions: 'Form 04',
          name: 'Recognition',
        },
      ],
    };
  }
}
