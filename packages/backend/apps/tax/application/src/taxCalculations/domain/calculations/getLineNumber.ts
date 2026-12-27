import { TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { type Fraction } from '../models/Fraction.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxAttributeValue } from '../models/TaxAttributeValue.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { type TaxLine } from '../models/TaxLine.js';
import { UnknownTaxFactsError } from '../models/UnknownTaxFactsError.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';

export function getLineNumber(key: string, line: TaxLine): Fraction {
  const attribute: TaxAttributeValue | undefined = line.attributes.get(key);

  if (attribute === undefined) {
    throw new UnknownTaxFactsError([
      {
        key,
        lineId: line.id,
        subject: TaxAttributeSubject.line,
        type: UnknownTaxFactType.attribute,
      },
    ]);
  }

  if (attribute.type !== TaxAttributeValueType.number) {
    throw new TaxableOrderInvalidError();
  }

  return buildFractionFromDecimal(attribute.value);
}
