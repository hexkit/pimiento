import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { isAddressInTaxZone } from '../../../taxZones/domain/calculations/isAddressInTaxZone.js';
import { type TaxAddressField } from '../../../taxZones/domain/models/TaxAddressField.js';
import { type TaxZone } from '../../../taxZones/domain/models/TaxZone.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';

export function evaluateTaxZone(
  taxZoneId: string,
  place: TaxPlace,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const taxZone: TaxZone | undefined = context.schedule.taxZones.find(
    ({ id }: TaxZone): boolean => id === taxZoneId,
  );

  const truth: Truth<TaxAddressField> = isAddressInTaxZone(
    taxZone ?? { areas: [] },
    line.addressByPlace[place],
  );

  return truth.isDecided
    ? truth
    : {
        isDecided: false,
        missing: truth.missing.map(
          (field: TaxAddressField): UnknownTaxFact => ({
            field,
            place,
            type: UnknownTaxFactType.addressField,
          }),
        ),
      };
}
