import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import { type TaxRule, type TaxRuleCreation } from '@pimiento/backend-http';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { createTaxRule } from '../actions/createTaxRule.js';
import { readTaxRules } from '../actions/readTaxRules.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import { buildEveryTaxCondition } from '../calculations/buildEveryTaxCondition.js';
import { buildPercentageTaxRuleCreation } from '../calculations/buildPercentageTaxRuleCreation.js';
import {
  createTaxRuleOperation,
  deleteTaxRuleOperation,
  searchTaxRulesOperation,
  updateTaxRuleOperation,
} from '../data/taxHttpOperations.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { type ScenarioTaxRule } from '../models/ScenarioTaxRule.js';

const ANY_PERCENTAGE: number = 21;
const ANY_RANK: number = 10;
const EURO_CODE: string = 'eur';
const UNKNOWN_TAX_ID: string = '7d3c2b1a-5e6f-4a8b-9c0d-1e2f3a4b5c6d';

async function sendNewTaxRule(
  world: E2eWorld,
  name: string,
  { id, storeId }: ScenarioTaxItem,
  taxRuleCreation: TaxRuleCreation,
): Promise<RecordedHttpResponse> {
  return sendTaxOperation(world, name, createTaxRuleOperation, {
    body: taxRuleCreation,
    pathParameters: { storeId, taxId: id },
  });
}

function buildTaxRuleWithEveryCondition(
  name: string,
  taxZoneId: string,
): TaxRuleCreation {
  return {
    ...buildPercentageTaxRuleCreation(name, ANY_RANK, ANY_PERCENTAGE, [], []),
    match: {
      conditions: buildEveryTaxCondition(taxZoneId, EURO_CODE),
      taxClassIds: [],
      taxRequirementIds: [],
    },
  };
}

Given(
  '{string} created the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}%',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
  ): Promise<void> {
    await createTaxRule(
      this,
      name,
      taxRuleAlias,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(taxRuleAlias, rank, percentage, [], []),
    );
  },
);

When(
  '{string} creates the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}%',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
  ): Promise<void> {
    await sendNewTaxRule(
      this,
      name,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(taxRuleAlias, rank, percentage, [], []),
    );
  },
);

Given(
  '{string} created the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}% for the tax class {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
    taxClassAlias: string,
  ): Promise<void> {
    await createTaxRule(
      this,
      name,
      taxRuleAlias,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(
        taxRuleAlias,
        rank,
        percentage,
        [this.resources.require('taxClass', taxClassAlias).id],
        [],
      ),
    );
  },
);

When(
  '{string} creates the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}% for the tax class {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
    taxClassAlias: string,
  ): Promise<void> {
    await sendNewTaxRule(
      this,
      name,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(
        taxRuleAlias,
        rank,
        percentage,
        [this.resources.require('taxClass', taxClassAlias).id],
        [],
      ),
    );
  },
);

Given(
  '{string} created the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}% that needs the tax requirement {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
    taxRequirementAlias: string,
  ): Promise<void> {
    await createTaxRule(
      this,
      name,
      taxRuleAlias,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(
        taxRuleAlias,
        rank,
        percentage,
        [],
        [this.resources.require('taxRequirement', taxRequirementAlias).id],
      ),
    );
  },
);

When(
  '{string} creates the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}% that needs the tax requirement {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
    taxRequirementAlias: string,
  ): Promise<void> {
    await sendNewTaxRule(
      this,
      name,
      this.resources.require('tax', taxAlias),
      buildPercentageTaxRuleCreation(
        taxRuleAlias,
        rank,
        percentage,
        [],
        [this.resources.require('taxRequirement', taxRequirementAlias).id],
      ),
    );
  },
);

Given(
  '{string} created the tax rule {string} of the tax {string} with every kind of condition, some about the tax zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    taxZoneAlias: string,
  ): Promise<void> {
    const { id: taxZoneId }: ScenarioTaxItem = this.resources.require(
      'taxZone',
      taxZoneAlias,
    );

    await createTaxRule(
      this,
      name,
      taxRuleAlias,
      this.resources.require('tax', taxAlias),
      buildTaxRuleWithEveryCondition(taxRuleAlias, taxZoneId),
    );
  },
);

Given(
  '{string} created the tax rule {string} of the tax {string} with the rank {int} and a rate of {int}% for sellers in the tax zone {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    taxAlias: string,
    rank: number,
    percentage: number,
    taxZoneAlias: string,
  ): Promise<void> {
    await createTaxRule(
      this,
      name,
      taxRuleAlias,
      this.resources.require('tax', taxAlias),
      {
        ...buildPercentageTaxRuleCreation(
          taxRuleAlias,
          rank,
          percentage,
          [],
          [],
        ),
        match: {
          conditions: [
            {
              isNegated: false,
              place: 'seller',
              taxZoneIds: [this.resources.require('taxZone', taxZoneAlias).id],
              type: 'place',
            },
          ],
          taxClassIds: [],
          taxRequirementIds: [],
        },
      },
    );
  },
);

When(
  '{string} changes the rank of the tax rule {string} to {int}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    rank: number,
  ): Promise<void> {
    const { id, storeId, taxId }: ScenarioTaxRule = this.resources.require(
      'taxRule',
      taxRuleAlias,
    );

    await sendTaxOperation(this, name, updateTaxRuleOperation, {
      body: { rank },
      pathParameters: { storeId, taxId, taxRuleId: id },
    });
  },
);

When(
  '{string} changes the rank of the tax rule {string} to {int} through the tax {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
    rank: number,
    taxAlias: string,
  ): Promise<void> {
    const { id, storeId }: ScenarioTaxRule = this.resources.require(
      'taxRule',
      taxRuleAlias,
    );

    await sendTaxOperation(this, name, updateTaxRuleOperation, {
      body: { rank },
      pathParameters: {
        storeId,
        taxId: this.resources.require('tax', taxAlias).id,
        taxRuleId: id,
      },
    });
  },
);

When(
  '{string} deletes the tax rule {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxRuleAlias: string,
  ): Promise<void> {
    const { id, storeId, taxId }: ScenarioTaxRule = this.resources.require(
      'taxRule',
      taxRuleAlias,
    );

    await sendTaxOperation(this, name, deleteTaxRuleOperation, {
      pathParameters: { storeId, taxId, taxRuleId: id },
    });
  },
);

When(
  '{string} lists the tax rules of the tax {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxAlias: string,
  ): Promise<void> {
    const { id, storeId }: ScenarioTaxItem = this.resources.require(
      'tax',
      taxAlias,
    );

    await sendTaxOperation(this, name, searchTaxRulesOperation, {
      pathParameters: { storeId, taxId: id },
    });
  },
);

When(
  '{string} lists the tax rules of an unknown tax of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, searchTaxRulesOperation, {
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
        taxId: UNKNOWN_TAX_ID,
      },
    });
  },
);

Then(
  'the created tax rule of {string} has the rank {int} and a rate of {int}% for the tax class {string}',
  function (
    this: E2eWorld,
    name: string,
    rank: number,
    percentage: number,
    taxClassAlias: string,
  ): void {
    const taxRule: TaxRule = requireContractBody(
      this.requireResponse(createTaxRuleOperation, name),
      'TaxRule',
    );
    const { match, treatment }: TaxRuleCreation =
      buildPercentageTaxRuleCreation(
        taxRule.name,
        rank,
        percentage,
        [this.resources.require('taxClass', taxClassAlias).id],
        [],
      );

    assert.equal(taxRule.rank, rank);
    assert.deepEqual(taxRule.match, match);
    assert.deepEqual(taxRule.treatment, treatment);
  },
);

Then(
  'the tax rule search of {string} finds the ranks {int}, {int} and {int}, in that order',
  function (
    this: E2eWorld,
    name: string,
    firstRank: number,
    secondRank: number,
    thirdRank: number,
  ): void {
    assert.deepEqual(
      requireContractBody(
        this.requireResponse(searchTaxRulesOperation, name),
        'TaxRulePage',
      ).items.map(({ rank }: TaxRule): number => rank),
      [firstRank, secondRank, thirdRank],
    );
  },
);

Then(
  'the tax {string} has {int} tax rules for {string}',
  async function (
    this: E2eWorld,
    taxAlias: string,
    taxRuleCount: number,
    name: string,
  ): Promise<void> {
    assert.equal(
      (await readTaxRules(this, name, taxAlias)).length,
      taxRuleCount,
    );
  },
);

Then(
  'the only tax rule of the tax {string} is {string} with every kind of condition, some about the tax zone {string}, for {string}',
  async function (
    this: E2eWorld,
    taxAlias: string,
    taxRuleAlias: string,
    taxZoneAlias: string,
    name: string,
  ): Promise<void> {
    const { id: taxZoneId }: ScenarioTaxItem = this.resources.require(
      'taxZone',
      taxZoneAlias,
    );

    const { match, treatment }: TaxRuleCreation =
      buildTaxRuleWithEveryCondition(taxRuleAlias, taxZoneId);

    assert.deepEqual(
      (await readTaxRules(this, name, taxAlias)).map(
        (taxRule: TaxRule): Pick<TaxRule, 'match' | 'treatment'> => ({
          match: taxRule.match,
          treatment: taxRule.treatment,
        }),
      ),
      [{ match, treatment }],
    );
  },
);
