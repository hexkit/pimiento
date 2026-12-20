import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Problem } from '@pimiento/backend-http';
import { type Context, Hono } from 'hono';

import { noBodyMiddleware } from './noBodyMiddleware.js';

const OPERATION_PATH: string = '/operation';

describe(noBodyMiddleware, () => {
  let app: Hono;
  let routeHandlerMock: Mock<() => void>;

  beforeAll(() => {
    routeHandlerMock = vitest.fn();

    app = new Hono();

    app.delete(
      OPERATION_PATH,
      noBodyMiddleware,
      (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      },
    );
  });

  describe.each<[string, Record<string, string>]>([
    ['no body headers', {}],
    ['a content-length of 0', { 'content-length': '0' }],
    ['a content type without a body', { 'content-type': 'application/json' }],
  ])(
    'having a request with %s',
    (_: string, headers: Record<string, string>) => {
      describe('when called', () => {
        let response: Response;

        beforeAll(async () => {
          response = await app.request(OPERATION_PATH, {
            headers,
            method: 'DELETE',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reach the route', () => {
          expect(routeHandlerMock).toHaveBeenCalledTimes(1);
          expect(response.status).toBe(204);
        });
      });
    },
  );

  describe.each<[string, Record<string, string>]>([
    [
      'a JSON body',
      { 'content-length': '2', 'content-type': 'application/json' },
    ],
    ['a chunked body', { 'transfer-encoding': 'chunked' }],
    ['a content-length that is not a number', { 'content-length': 'two' }],
  ])(
    'having a request with %s',
    (_: string, headers: Record<string, string>) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await (
            await app.request(OPERATION_PATH, {
              headers,
              method: 'DELETE',
            })
          ).json();
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          const expected: Problem = {
            code: 'invalid-request',
            status: 400,
            title: 'Bad Request',
            type: 'about:blank',
          };

          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
