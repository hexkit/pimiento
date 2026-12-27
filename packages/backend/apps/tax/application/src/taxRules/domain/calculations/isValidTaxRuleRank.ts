export function isValidTaxRuleRank(rank: number): boolean {
  return Number.isSafeInteger(rank) && rank >= 0;
}
