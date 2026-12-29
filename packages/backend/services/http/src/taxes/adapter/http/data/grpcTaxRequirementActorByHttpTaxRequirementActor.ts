import { type TaxRequirementActor as HttpTaxRequirementActor } from '@pimiento/backend-http';
import { TaxRequirementActor } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_REQUIREMENT_ACTOR_BY_HTTP_TAX_REQUIREMENT_ACTOR: Readonly<
  Record<HttpTaxRequirementActor, TaxRequirementActor>
> = {
  authority: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_AUTHORITY,
  buyer: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
  store: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_STORE,
};
