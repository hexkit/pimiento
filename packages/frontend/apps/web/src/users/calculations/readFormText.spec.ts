import { beforeAll, describe, expect, it } from 'vitest';

import { readFormText } from './readFormText.ts';

describe(readFormText, () => {
  describe('having a FormData with a text entry', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = new FormData();
      formDataFixture.set('email', 'shopper@pimiento.test');
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readFormText(formDataFixture, 'email');
      });

      it('should return the entry', () => {
        expect(result).toBe('shopper@pimiento.test');
      });
    });
  });

  describe('having a FormData with a file entry', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = new FormData();
      formDataFixture.set('email', new Blob(['file']));
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readFormText(formDataFixture, 'email');
      });

      it('should return an empty string', () => {
        expect(result).toBe('');
      });
    });
  });

  describe('having a FormData without the entry', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readFormText(new FormData(), 'email');
      });

      it('should return an empty string', () => {
        expect(result).toBe('');
      });
    });
  });
});
