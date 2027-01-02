import { type GeoOption } from '../models/GeoOption.ts';

const COMBINING_MARK_PATTERN: RegExp = /\p{Mark}/gu;

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(COMBINING_MARK_PATTERN, '')
    .toLocaleLowerCase('en');
}

export function filterGeoOptions(
  options: readonly GeoOption[],
  text: string,
): GeoOption[] {
  const normalizedText: string = normalize(text.trim());

  if (normalizedText === '') {
    return [...options];
  }

  return options.filter(
    (option: GeoOption): boolean =>
      normalize(option.label).includes(normalizedText) ||
      normalize(option.hint).includes(normalizedText),
  );
}
