import { type TaxAttributeFlagTest } from './TaxAttributeFlagTest.js';
import { type TaxAttributeNumberTest } from './TaxAttributeNumberTest.js';
import { type TaxAttributePresenceTest } from './TaxAttributePresenceTest.js';
import { type TaxAttributeTextTest } from './TaxAttributeTextTest.js';

export type TaxAttributeTest =
  | TaxAttributeFlagTest
  | TaxAttributeNumberTest
  | TaxAttributePresenceTest
  | TaxAttributeTextTest;
