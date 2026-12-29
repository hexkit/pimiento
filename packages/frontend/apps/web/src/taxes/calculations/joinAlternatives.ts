const ALTERNATIVE_FORMAT: Intl.ListFormat = new Intl.ListFormat('en', {
  type: 'disjunction',
});

export function joinAlternatives(alternatives: readonly string[]): string {
  return ALTERNATIVE_FORMAT.format(alternatives);
}
