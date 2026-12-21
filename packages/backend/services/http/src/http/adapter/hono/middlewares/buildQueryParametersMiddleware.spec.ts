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

import { buildQueryParametersMiddleware } from './buildQueryParametersMiddleware.js';

const OPERATION_PATH: string = '/operation';

describe(buildQueryParametersMiddleware, () => {
  let app: Hono;
  let routeHandlerMock: Mock<() => void>;

  beforeAll(() => {
    routeHandlerMock = vitest.fn();

    app = new Hono();

    app.get(
      OPERATION_PATH,
      buildQueryParametersMiddleware(['page', 'pageSize'], ['ids']),
      (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      },
    );
  });

  describe.each<[string, string]>([
    ['no query string', ''],
    ['an allowed parameter', '?page=2'],
    ['every allowed parameter once', '?page=2&pageSize=20'],
    ['an exploded parameter once', '?ids=a'],
    ['an exploded parameter repeated', '?ids=a&ids=b&page=2'],
  ])('having a request with %s', (_: string, searchFixture: string) => {
    describe('when called', () => {
      let response: Response;

      beforeAll(async () => {
        response = await app.request(`${OPERATION_PATH}${searchFixture}`);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(response.status).toBe(204);
      });
    });
  });

  describe.each<[string, string]>([
    ['an unknown parameter', '?roles=admin'],
    ['an allowed and an unknown parameter', '?page=1&roles=admin'],
    ['a repeated parameter', '?page=1&page=2'],
    ['a repeated parameter beside an exploded one', '?ids=a&page=1&page=2'],
  ])('having a request with %s', (_: string, searchFixture: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await (
          await app.request(`${OPERATION_PATH}${searchFixture}`)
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
  });
});
