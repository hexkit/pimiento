import { readFormText } from './readFormText.ts';

export function isPasswordConfirmed(formData: FormData): boolean {
  return (
    readFormText(formData, 'password') ===
    readFormText(formData, 'passwordConfirmation')
  );
}
