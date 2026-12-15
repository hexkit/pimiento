import { beforeAll, describe, expect, it } from 'vitest';

import { isPasswordConfirmed } from './isPasswordConfirmed.ts';

function buildFormData(password: string, confirmation: string): FormData {
  const formData: FormData = new FormData();
  formData.set('password', password);
  formData.set('passwordConfirmation', confirmation);

  return formData;
}

describe(isPasswordConfirmed, () => {
  describe('having a FormData with matching passwords', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isPasswordConfirmed(
          buildFormData('pepper-password', 'pepper-password'),
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });
  });

  describe('having a FormData with different passwords', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isPasswordConfirmed(
          buildFormData('pepper-password', 'pepper-passw0rd'),
        );
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });
});
