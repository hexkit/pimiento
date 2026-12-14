const JSON_MEDIA_TYPE: string = 'application/json';
const UTF8_CHARSET_PARAMETERS: ReadonlySet<string> = new Set([
  'charset="utf-8"',
  'charset=utf-8',
]);
const PARAMETER_SEPARATOR: string = ';';

export function isJsonMediaType(contentType: string | undefined): boolean {
  if (contentType === undefined) {
    return false;
  }

  const [mediaType, ...parameters]: string[] = contentType
    .split(PARAMETER_SEPARATOR)
    .map((part: string): string => part.trim().toLowerCase());

  return (
    mediaType === JSON_MEDIA_TYPE &&
    parameters.every((parameter: string): boolean =>
      UTF8_CHARSET_PARAMETERS.has(parameter),
    )
  );
}
