import {
  type TaxZoneAreaCreation,
  type TaxZoneCreation,
} from '@pimiento/backend-http';

import { readTaxListItems } from './readTaxListItems.ts';
import { readTaxName } from './readTaxName.ts';
import { readTaxZoneArea } from './readTaxZoneArea.ts';

export function readTaxZoneCreation(
  formData: FormData,
): TaxZoneCreation | undefined {
  const [firstArea, ...otherAreas]: TaxZoneAreaCreation[] =
    readTaxListItems(formData, 'areas', readTaxZoneArea) ?? [];

  return firstArea === undefined
    ? undefined
    : { areas: [firstArea, ...otherAreas], name: readTaxName(formData) };
}
