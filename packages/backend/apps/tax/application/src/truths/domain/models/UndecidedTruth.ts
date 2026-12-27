export interface UndecidedTruth<TMissing> {
  isDecided: false;
  missing: readonly TMissing[];
}
