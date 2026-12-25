export function isValidMeasure(measure: number): boolean {
  return Number.isFinite(measure) && measure >= 0;
}
