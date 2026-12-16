import { beforeAll, describe, expect, it } from 'vitest';

import { RecordedHttpResponseFixtures } from '../../http/fixtures/RecordedHttpResponseFixtures.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { RecordedResponses } from './RecordedResponses.js';

describe(RecordedResponses, () => {
  describe('.require', () => {
    describe('having a recorded response and its alias', () => {
      let responseFixture: RecordedHttpResponse;
      let aliasFixture: string;
      let recordedResponses: RecordedResponses;

      beforeAll(() => {
        responseFixture = RecordedHttpResponseFixtures.any;
        aliasFixture = 'Alice';
        recordedResponses = new RecordedResponses();

        recordedResponses.record(responseFixture, aliasFixture);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = recordedResponses.require(
            responseFixture.operation,
            aliasFixture,
          );
        });

        it('should return the response', () => {
          expect(result).toBe(responseFixture);
        });
      });
    });

    describe('having a response recorded under another alias', () => {
      let responseFixture: RecordedHttpResponse;
      let recordedResponses: RecordedResponses;

      beforeAll(() => {
        responseFixture = RecordedHttpResponseFixtures.any;
        recordedResponses = new RecordedResponses();

        recordedResponses.record(responseFixture, 'Alice');
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            recordedResponses.require(responseFixture.operation, 'Bob');
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw an Error', () => {
          const expected: Partial<Error> = {
            message: 'No GET /v1/users/me response was recorded for "Bob"',
          };

          expect(result).toBeInstanceOf(Error);
          expect(result).toStrictEqual(expect.objectContaining(expected));
        });
      });
    });
  });

  describe('.toJSON', () => {
    describe('having a recorded response', () => {
      let responseFixture: RecordedHttpResponse;
      let recordedResponses: RecordedResponses;

      beforeAll(() => {
        responseFixture = RecordedHttpResponseFixtures.any;
        recordedResponses = new RecordedResponses();

        recordedResponses.record(responseFixture, 'Alice');
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = recordedResponses.toJSON();
        });

        it('should return the responses by key', () => {
          expect(result).toStrictEqual({
            'GET /v1/users/me Alice': responseFixture,
          });
        });
      });
    });
  });
});
