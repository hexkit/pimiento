import { type HttpOperation } from '../../http/models/HttpOperation.js';

const TAX_CLASSES_PATH: string = '/v1/stores/{storeId}/tax-classes';
const TAX_CLASS_PATH: string = `${TAX_CLASSES_PATH}/{taxClassId}`;
const TAXES_PATH: string = '/v1/stores/{storeId}/taxes';
const TAX_PATH: string = `${TAXES_PATH}/{taxId}`;
const TAX_REQUIREMENTS_PATH: string = '/v1/stores/{storeId}/tax-requirements';
const TAX_REQUIREMENT_PATH: string = `${TAX_REQUIREMENTS_PATH}/{taxRequirementId}`;
const TAX_RULES_PATH: string = `${TAX_PATH}/tax-rules`;
const TAX_RULE_PATH: string = `${TAX_RULES_PATH}/{taxRuleId}`;
const TAX_ZONES_PATH: string = '/v1/stores/{storeId}/tax-zones';
const TAX_ZONE_PATH: string = `${TAX_ZONES_PATH}/{taxZoneId}`;

export const createTaxClassOperation: HttpOperation = {
  method: 'POST',
  path: TAX_CLASSES_PATH,
};

export const deleteTaxClassOperation: HttpOperation = {
  method: 'DELETE',
  path: TAX_CLASS_PATH,
};

export const searchTaxClassesOperation: HttpOperation = {
  method: 'GET',
  path: TAX_CLASSES_PATH,
};

export const updateTaxClassOperation: HttpOperation = {
  method: 'PATCH',
  path: TAX_CLASS_PATH,
};

export const createTaxOperation: HttpOperation = {
  method: 'POST',
  path: TAXES_PATH,
};

export const deleteTaxOperation: HttpOperation = {
  method: 'DELETE',
  path: TAX_PATH,
};

export const searchTaxesOperation: HttpOperation = {
  method: 'GET',
  path: TAXES_PATH,
};

export const updateTaxOperation: HttpOperation = {
  method: 'PATCH',
  path: TAX_PATH,
};

export const createTaxRequirementOperation: HttpOperation = {
  method: 'POST',
  path: TAX_REQUIREMENTS_PATH,
};

export const deleteTaxRequirementOperation: HttpOperation = {
  method: 'DELETE',
  path: TAX_REQUIREMENT_PATH,
};

export const searchTaxRequirementsOperation: HttpOperation = {
  method: 'GET',
  path: TAX_REQUIREMENTS_PATH,
};

export const updateTaxRequirementOperation: HttpOperation = {
  method: 'PATCH',
  path: TAX_REQUIREMENT_PATH,
};

export const createTaxRuleOperation: HttpOperation = {
  method: 'POST',
  path: TAX_RULES_PATH,
};

export const deleteTaxRuleOperation: HttpOperation = {
  method: 'DELETE',
  path: TAX_RULE_PATH,
};

export const searchTaxRulesOperation: HttpOperation = {
  method: 'GET',
  path: TAX_RULES_PATH,
};

export const updateTaxRuleOperation: HttpOperation = {
  method: 'PATCH',
  path: TAX_RULE_PATH,
};

export const createTaxZoneOperation: HttpOperation = {
  method: 'POST',
  path: TAX_ZONES_PATH,
};

export const deleteTaxZoneOperation: HttpOperation = {
  method: 'DELETE',
  path: TAX_ZONE_PATH,
};

export const searchTaxZonesOperation: HttpOperation = {
  method: 'GET',
  path: TAX_ZONES_PATH,
};

export const updateTaxZoneOperation: HttpOperation = {
  method: 'PATCH',
  path: TAX_ZONE_PATH,
};
