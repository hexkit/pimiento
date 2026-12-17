import { beforeAll, describe, expect, it } from 'vitest';

import { readMediaType } from './readMediaType.js';

describe(readMediaType, () => {
  describe('having a content type with parameters, spaces and upper case letters', () => {
    let contentTypeFixture: string;

    beforeAll(() => {
      contentTypeFixture = ' Application/Problem+JSON ; charset=utf-8';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readMediaType(contentTypeFixture);
      });

      it('should return the lower case media type', () => {
        expect(result).toBe('application/problem+json');
      });
    });
  });

  describe('having a content type with a suffix', () => {
    let contentTypeFixture: string;

    beforeAll(() => {
      contentTypeFixture = 'application/problem+jsonx';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readMediaType(contentTypeFixture);
      });

      it('should return the whole media type', () => {
        expect(result).toBe('application/problem+jsonx');
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readMediaType(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
