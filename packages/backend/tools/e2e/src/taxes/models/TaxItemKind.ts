import { type HttpOperation } from '../../http/models/HttpOperation.js';

export interface TaxItemKind {
  createOperation: HttpOperation;
  deleteOperation: HttpOperation;
  idParameterName: 'taxId' | 'taxRequirementId' | 'taxZoneId';
  pageSchemaName: 'TaxPage' | 'TaxRequirementPage' | 'TaxZonePage';
  resourceKind: 'tax' | 'taxRequirement' | 'taxZone';
  schemaName: 'Tax' | 'TaxRequirement' | 'TaxZone';
  searchOperation: HttpOperation;
  updateOperation: HttpOperation;
}
