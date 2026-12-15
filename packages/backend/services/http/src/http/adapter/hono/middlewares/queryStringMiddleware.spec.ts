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

import { queryStringMiddleware } from './queryStringMiddleware.js';

const OPERATION_PATH: string = '/operation';

describe(queryStringMiddleware, () => {
  let app: Hono;
  let routeHandlerMock: Mock<() => void>;

  beforeAll(() => {
    routeHandlerMock = vitest.fn();

    app = new Hono();

    app.get(
      OPERATION_PATH,
      queryStringMiddleware,
      (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      },
    );
  });

  describe('having a request without a query string', () => {
    describe('when called', () => {
      let response: Response;

      beforeAll(async () => {
        response = await app.request(OPERATION_PATH);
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

  describe('having a request with a query string', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await (
          await app.request(`${OPERATION_PATH}?roles=admin`)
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
