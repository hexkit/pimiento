export function readFormText(formData: FormData, name: string): string {
  const value: FormDataEntryValue | null = formData.get(name);

  return typeof value === 'string' ? value : '';
}
