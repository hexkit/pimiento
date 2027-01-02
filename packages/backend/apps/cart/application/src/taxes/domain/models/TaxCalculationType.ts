export enum TaxCalculationType {
  /** The taxes depend on a field that an address of the user lacks. */
  addressIncomplete = 'addressIncomplete',
  calculated = 'calculated',
  unknown = 'unknown',
}
