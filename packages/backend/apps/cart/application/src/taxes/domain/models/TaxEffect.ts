export enum TaxEffect {
  /** Part of what the user pays. */
  charge = 'charge',
  /** Changes no amount. */
  report = 'report',
  /** Kept by the user, who pays it to the authority. */
  withhold = 'withhold',
}
