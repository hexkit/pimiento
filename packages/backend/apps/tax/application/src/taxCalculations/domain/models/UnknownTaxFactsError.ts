import { type UnknownTaxFact } from './UnknownTaxFact.js';

const isUnknownTaxFactsErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-tax-application/isUnknownTaxFactsError',
);

export class UnknownTaxFactsError extends Error {
  public readonly [isUnknownTaxFactsErrorSymbol]: true;
  public readonly facts: readonly UnknownTaxFact[];

  constructor(facts: readonly UnknownTaxFact[]) {
    super('Taxes depend on unknown facts');
    this[isUnknownTaxFactsErrorSymbol] = true;
    this.facts = facts;
    this.name = 'UnknownTaxFactsError';
  }

  public static is(value: unknown): value is UnknownTaxFactsError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isUnknownTaxFactsErrorSymbol in value &&
      value[isUnknownTaxFactsErrorSymbol] === true
    );
  }
}
