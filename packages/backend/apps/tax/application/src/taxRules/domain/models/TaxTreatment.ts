import { type FollowItemsTreatment } from './FollowItemsTreatment.js';
import { type TaxedTreatment } from './TaxedTreatment.js';
import { type UntaxedTreatment } from './UntaxedTreatment.js';

export type TaxTreatment =
  | FollowItemsTreatment
  | TaxedTreatment
  | UntaxedTreatment;
