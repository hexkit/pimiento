import { type TaxRequirementActor } from './TaxRequirementActor.js';

export interface TaxRequirementStep {
  actor: TaxRequirementActor;
  instructions: string | null;
  name: string;
}
