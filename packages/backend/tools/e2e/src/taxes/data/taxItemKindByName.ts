import { type TaxItemKind } from '../models/TaxItemKind.js';
import { taxKind, taxRequirementKind, taxZoneKind } from './taxItemKinds.js';

export const taxItemKindByName: Readonly<Record<string, TaxItemKind>> = {
  tax: taxKind,
  'tax requirement': taxRequirementKind,
  'tax zone': taxZoneKind,
};
