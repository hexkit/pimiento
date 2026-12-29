import assert from 'node:assert/strict';

import { defineParameterType, Then, When } from '@cucumber/cucumber';

import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readTaxItems } from '../actions/readTaxItems.js';
import { sendTaxOperation } from '../actions/sendTaxOperation.js';
import { updateTaxItem } from '../actions/updateTaxItem.js';
import { taxItemKindByName } from '../data/taxItemKindByName.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { type TaxItemKind } from '../models/TaxItemKind.js';

defineParameterType({
  name: 'taxItemKind',
  regexp: new RegExp(Object.keys(taxItemKindByName).join('|')),
  transformer: (name: string): TaxItemKind => {
    const taxItemKind: TaxItemKind | undefined = taxItemKindByName[name];

    if (taxItemKind === undefined) {
      throw new Error(`Unknown tax item kind "${name}"`);
    }

    return taxItemKind;
  },
});

function assertFoundTaxItems(
  world: E2eWorld,
  name: string,
  taxItemKind: TaxItemKind,
  taxItemAliases: readonly string[],
): void {
  assert.deepEqual(
    requireContractBody(
      world.requireResponse(taxItemKind.searchOperation, name),
      taxItemKind.pageSchemaName,
    ).items.map(({ id }: { id: string }): string => id),
    taxItemAliases.map(
      (taxItemAlias: string): string =>
        world.resources.require(taxItemKind.resourceKind, taxItemAlias).id,
    ),
  );
}

When(
  '{string} renames the {taxItemKind} {string} to {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
    newName: string,
  ): Promise<void> {
    await updateTaxItem(this, name, taxItemKind, taxItemAlias, {
      name: newName,
    });
  },
);

When(
  '{string} changes the scope of the {taxItemKind} {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
  ): Promise<void> {
    await updateTaxItem(this, name, taxItemKind, taxItemAlias, {
      scope: 'order',
    });
  },
);

When(
  '{string} deletes the {taxItemKind} {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
  ): Promise<void> {
    const { id, storeId }: ScenarioTaxItem = this.resources.require(
      taxItemKind.resourceKind,
      taxItemAlias,
    );

    await sendTaxOperation(this, name, taxItemKind.deleteOperation, {
      pathParameters: { [taxItemKind.idParameterName]: id, storeId },
    });
  },
);

When(
  '{string} deletes the {taxItemKind} {string} through the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
    storeAlias: string,
  ): Promise<void> {
    const { id }: ScenarioTaxItem = this.resources.require(
      taxItemKind.resourceKind,
      taxItemAlias,
    );

    await sendTaxOperation(this, name, taxItemKind.deleteOperation, {
      pathParameters: {
        [taxItemKind.idParameterName]: id,
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

When(
  '{string} lists every {taxItemKind} of the store {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    storeAlias: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxItemKind.searchOperation, {
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
    });
  },
);

When(
  '{string} searches every {taxItemKind} of the store {string} by {string}',
  async function (
    this: E2eWorld,
    name: string,
    taxItemKind: TaxItemKind,
    storeAlias: string,
    nameLike: string,
  ): Promise<void> {
    await sendTaxOperation(this, name, taxItemKind.searchOperation, {
      pathParameters: {
        storeId: this.resources.require('store', storeAlias).id,
      },
      query: { nameLike },
    });
  },
);

Then(
  'the {taxItemKind} search of {string} finds only {string}',
  function (
    this: E2eWorld,
    taxItemKind: TaxItemKind,
    name: string,
    taxItemAlias: string,
  ): void {
    assertFoundTaxItems(this, name, taxItemKind, [taxItemAlias]);
  },
);

Then(
  'the {taxItemKind} search of {string} finds {string} and {string}, in that order',
  function (
    this: E2eWorld,
    taxItemKind: TaxItemKind,
    name: string,
    firstAlias: string,
    secondAlias: string,
  ): void {
    assertFoundTaxItems(this, name, taxItemKind, [firstAlias, secondAlias]);
  },
);

Then(
  'the {taxItemKind} {string} is named {string} for {string}',
  async function (
    this: E2eWorld,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
    expectedName: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      (await readTaxItems(this, name, taxItemKind, taxItemAlias)).map(
        (taxItem: { name: string }): string => taxItem.name,
      ),
      [expectedName],
    );
  },
);

Then(
  'the {taxItemKind} {string} is not found by {string}',
  async function (
    this: E2eWorld,
    taxItemKind: TaxItemKind,
    taxItemAlias: string,
    name: string,
  ): Promise<void> {
    assert.deepEqual(
      await readTaxItems(this, name, taxItemKind, taxItemAlias),
      [],
    );
  },
);
