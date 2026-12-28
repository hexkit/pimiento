import { type SeedTaxRule } from './SeedTaxRule.js';

export interface SeedTaxRate extends Partial<
  Pick<SeedTaxRule, 'classNames' | 'conditions' | 'requirementNames'>
> {
  description: string;
  percentage: number;
}
