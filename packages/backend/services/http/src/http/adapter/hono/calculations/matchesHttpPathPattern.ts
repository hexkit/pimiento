const PATH_SEPARATOR: string = '/';
const PATH_PARAMETER_PREFIX: string = ':';

export function matchesHttpPathPattern(pattern: string, path: string): boolean {
  const patternSegments: string[] = pattern.split(PATH_SEPARATOR);
  const pathSegments: string[] = path.split(PATH_SEPARATOR);

  return (
    patternSegments.length === pathSegments.length &&
    patternSegments.every((patternSegment: string, index: number): boolean =>
      matchesSegment(patternSegment, pathSegments[index] ?? ''),
    )
  );
}

function matchesSegment(patternSegment: string, pathSegment: string): boolean {
  if (patternSegment.startsWith(PATH_PARAMETER_PREFIX)) {
    return pathSegment !== '';
  }

  return patternSegment === pathSegment;
}
