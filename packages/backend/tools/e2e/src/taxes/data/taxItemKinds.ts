import { type TaxItemKind } from '../models/TaxItemKind.js';
import {
  createTaxOperation,
  createTaxRequirementOperation,
  createTaxZoneOperation,
  deleteTaxOperation,
  deleteTaxRequirementOperation,
  deleteTaxZoneOperation,
  searchTaxRequirementsOperation,
  searchTaxZonesOperation,
  searchTaxesOperation,
  updateTaxOperation,
  updateTaxRequirementOperation,
  updateTaxZoneOperation,
} from './taxHttpOperations.js';

export const taxKind: TaxItemKind = {
  createOperation: createTaxOperation,
  deleteOperation: deleteTaxOperation,
  idParameterName: 'taxId',
  pageSchemaName: 'TaxPage',
  resourceKind: 'tax',
  schemaName: 'Tax',
  searchOperation: searchTaxesOperation,
  updateOperation: updateTaxOperation,
};

export const taxRequirementKind: TaxItemKind = {
  createOperation: createTaxRequirementOperation,
  deleteOperation: deleteTaxRequirementOperation,
  idParameterName: 'taxRequirementId',
  pageSchemaName: 'TaxRequirementPage',
  resourceKind: 'taxRequirement',
  schemaName: 'TaxRequirement',
  searchOperation: searchTaxRequirementsOperation,
  updateOperation: updateTaxRequirementOperation,
};

export const taxZoneKind: TaxItemKind = {
  createOperation: createTaxZoneOperation,
  deleteOperation: deleteTaxZoneOperation,
  idParameterName: 'taxZoneId',
  pageSchemaName: 'TaxZonePage',
  resourceKind: 'taxZone',
  schemaName: 'TaxZone',
  searchOperation: searchTaxZonesOperation,
  updateOperation: updateTaxZoneOperation,
};
