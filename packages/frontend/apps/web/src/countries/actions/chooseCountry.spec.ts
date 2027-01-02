import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../server/countryCookie.ts'), () => ({
  writeCountryCookie: vitest.fn(),
}));

import { writeCountryCookie } from '../server/countryCookie.ts';
import { chooseCountry } from './chooseCountry.ts';

function buildFormData(countryCode: string): FormData {
  const formData: FormData = new FormData();
  formData.set('countryCode', countryCode);

  return formData;
}

describe(chooseCountry, () => {
  describe('having a country code', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await chooseCountry(buildFormData('PT'));
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should write the cookie', () => {
        expect(writeCountryCookie).toHaveBeenCalledExactlyOnceWith('PT');
      });
    });
  });

  describe.each<[string, FormData]>([
    ['a text that is not a country code', buildFormData('<script>')],
    ['no country', new FormData()],
  ])('having %s', (_: string, formDataFixture: FormData) => {
    describe('when called', () => {
      beforeAll(async () => {
        await chooseCountry(formDataFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not write the cookie', () => {
        expect(writeCountryCookie).not.toHaveBeenCalled();
      });
    });
  });
});
