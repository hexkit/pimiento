import { type TaxAttributeTestType } from './TaxAttributeTestType.js';

export interface TaxAttributePresenceTest {
  isPresent: boolean;
  type: TaxAttributeTestType.presence;
}
