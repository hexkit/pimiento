export class FormDataFixtures {
  public static withFields(
    fields: readonly (readonly [string, string])[],
  ): FormData {
    const formData: FormData = new FormData();

    for (const [name, value] of fields) {
      formData.append(name, value);
    }

    return formData;
  }
}
