export function readFormTexts(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .filter(
      (value: FormDataEntryValue): value is string => typeof value === 'string',
    );
}
