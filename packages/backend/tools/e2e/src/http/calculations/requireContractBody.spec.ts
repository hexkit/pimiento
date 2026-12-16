import { beforeAll, describe, expect, it } from 'vitest';

import { RecordedHttpResponseFixtures } from '../fixtures/RecordedHttpResponseFixtures.js';
import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';
import { requireContractBody } from './requireContractBody.js';

describe(requireContractBody, () => {
  describe('having a response with a body matching the schema', () => {
    let responseFixture: RecordedHttpResponse;

    beforeAll(() => {
      responseFixture = RecordedHttpResponseFixtures.withBodyWithUser;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireContractBody(responseFixture, 'User');
      });

      it('should return the body', () => {
        expect(result).toBe(responseFixture.body);
      });
    });
  });

  describe('having a response with a body not matching the schema', () => {
    let responseFixture: RecordedHttpResponse;

    beforeAll(() => {
      responseFixture = RecordedHttpResponseFixtures.withBodyWithIncompleteUser;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          requireContractBody(responseFixture, 'User');
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toBeInstanceOf(Error);
        expect((result as Error).message).toMatch(
          /^GET \/v1\/users\/me \(200\) answered a body that is not a User: .*must have required property 'id'/,
        );
      });
    });
  });

  describe('having a response without a body', () => {
    let responseFixture: RecordedHttpResponse;

    beforeAll(() => {
      responseFixture = RecordedHttpResponseFixtures.withoutBody;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          requireContractBody(responseFixture, 'Problem');
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toBeInstanceOf(Error);
        expect((result as Error).message).toMatch(
          /^GET \/v1\/users\/me \(204\) answered a body that is not a Problem: /,
        );
      });
    });
  });
});
