const MEDIA_TYPE_PARAMETER_SEPARATOR: string = ';';

export function readMediaType(
  contentType: string | undefined,
): string | undefined {
  return contentType
    ?.split(MEDIA_TYPE_PARAMETER_SEPARATOR)[0]
    ?.trim()
    .toLowerCase();
}
