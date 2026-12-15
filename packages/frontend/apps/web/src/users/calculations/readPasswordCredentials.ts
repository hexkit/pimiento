import { type PasswordCredentials } from '@pimiento/backend-http';

import { readFormText } from './readFormText.ts';

export function readPasswordCredentials(
  formData: FormData,
): PasswordCredentials {
  return {
    email: readFormText(formData, 'email'),
    password: readFormText(formData, 'password'),
  };
}
