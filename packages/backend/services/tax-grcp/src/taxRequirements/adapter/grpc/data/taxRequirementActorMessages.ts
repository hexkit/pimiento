import { TaxRequirementActor } from '@pimiento/backend-tax-application';
import { TaxRequirementActor as TaxRequirementActorMessage } from '@pimiento/backend-tax-grpc';

export const TAX_REQUIREMENT_ACTOR_MESSAGES: Readonly<
  Record<TaxRequirementActor, TaxRequirementActorMessage>
> = {
  [TaxRequirementActor.authority]:
    TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_AUTHORITY,
  [TaxRequirementActor.buyer]:
    TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_BUYER,
  [TaxRequirementActor.store]:
    TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_STORE,
};
