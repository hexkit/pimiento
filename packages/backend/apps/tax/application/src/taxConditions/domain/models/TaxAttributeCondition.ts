import { type TaxAttributeSubject } from './TaxAttributeSubject.js';
import { type TaxAttributeTest } from './TaxAttributeTest.js';
import { type TaxConditionType } from './TaxConditionType.js';

export interface TaxAttributeCondition {
  key: string;
  subject: TaxAttributeSubject;
  test: TaxAttributeTest;
  type: TaxConditionType.attribute;
}
