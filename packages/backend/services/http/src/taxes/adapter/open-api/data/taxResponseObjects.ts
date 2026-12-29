import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

function buildJsonResponseObject(
  schemaName: string,
  description: string,
): OpenApi3Dot1ResponseObject {
  return {
    content: {
      'application/json': {
        schema: {
          $ref: `#/components/schemas/${schemaName}`,
        },
      },
    },
    description,
  };
}

export const createdTaxClassResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxClass', 'The created tax class.');

export const renamedTaxClassResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxClass', 'The renamed tax class.');

export const deletedTaxClassResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The tax class is deleted. No body is returned.',
};

export const taxClassPageResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject(
    'TaxClassPage',
    'One page of the tax classes of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
  );

export const createdTaxResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('Tax', 'The created tax.');

export const updatedTaxResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('Tax', 'The updated tax.');

export const deletedTaxResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The tax and its tax rules are deleted. No body is returned.',
};

export const taxPageResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject(
    'TaxPage',
    'One page of the taxes of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
  );

export const createdTaxRequirementResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxRequirement', 'The created tax requirement.');

export const updatedTaxRequirementResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxRequirement', 'The updated tax requirement.');

export const deletedTaxRequirementResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The tax requirement is deleted. No body is returned.',
};

export const taxRequirementPageResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject(
    'TaxRequirementPage',
    'One page of the tax requirements of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
  );

export const createdTaxRuleResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxRule', 'The created tax rule.');

export const updatedTaxRuleResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxRule', 'The updated tax rule.');

export const deletedTaxRuleResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The tax rule is deleted. No body is returned.',
};

export const taxRulePageResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject(
    'TaxRulePage',
    'One page of the tax rules of the tax, ordered by rank, with the page and the page size it was read with. A page past the last tax rule has no items.',
  );

export const createdTaxZoneResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxZone', 'The created tax zone.');

export const updatedTaxZoneResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject('TaxZone', 'The updated tax zone.');

export const deletedTaxZoneResponseObject: OpenApi3Dot1ResponseObject = {
  description: 'The tax zone is deleted. No body is returned.',
};

export const taxZonePageResponseObject: OpenApi3Dot1ResponseObject =
  buildJsonResponseObject(
    'TaxZonePage',
    'One page of the tax zones of the store whose name matches, ordered by name, then by identifier, with the page and the page size it was read with. A page past the last match has no items.',
  );
