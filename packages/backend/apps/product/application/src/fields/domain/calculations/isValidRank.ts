const MAXIMUM_RANK: number = 2_147_483_647;

export function isValidRank(rank: number): boolean {
  return Number.isInteger(rank) && rank >= 0 && rank <= MAXIMUM_RANK;
}
