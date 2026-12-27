import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxAttributeValueType } from './TaxAttributeValueType.js';

interface TaxAttributeFlagValue {
  type: TaxAttributeValueType.flag;
  value: boolean;
}

interface TaxAttributeNumberValue {
  type: TaxAttributeValueType.number;
  value: Decimal;
}

interface TaxAttributeTextValue {
  type: TaxAttributeValueType.text;
  value: string;
}

export type TaxAttributeValue =
  | TaxAttributeFlagValue
  | TaxAttributeNumberValue
  | TaxAttributeTextValue;
