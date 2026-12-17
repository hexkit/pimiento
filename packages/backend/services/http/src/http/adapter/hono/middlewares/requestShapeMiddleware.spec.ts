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

import { requestShapeMiddleware } from './requestShapeMiddleware.js';

const OPERATION_PATH: string = '/operation';
const JSON_BODY: Readonly<Record<string, unknown>> = {
  email: 'jsmith@example.com',
};

interface ShapeResponse {
  body: unknown;
  status: number;
}

function buildProblem(
  code: Problem['code'],
  status: number,
  title: string,
): Problem {
  return {
    code,
    status,
    title,
    type: 'about:blank',
  };
}

async function readShapeResponse(response: Response): Promise<ShapeResponse> {
  return {
    body: await response.json(),
    status: response.status,
  };
}

describe(requestShapeMiddleware, () => {
  let app: Hono;
  let routeHandlerMock: Mock<(body: unknown) => void>;
  let onErrorMock: Mock<(error: Error) => void>;

  beforeAll(() => {
    routeHandlerMock = vitest.fn();
    onErrorMock = vitest.fn();

    app = new Hono();

    app.post(
      OPERATION_PATH,
      requestShapeMiddleware,
      async (context: Context): Promise<Response> => {
        const body: unknown = await context.req.json();

        routeHandlerMock(body);

        return context.json({ received: body });
      },
    );
    app.onError((error: Error, context: Context): Response => {
      onErrorMock(error);

      return context.json({ failed: true }, 500);
    });
  });

  describe.each<[string, string, RequestInit, Problem]>([
    [
      'no content type',
      OPERATION_PATH,
      {
        body: JSON.stringify(JSON_BODY),
        method: 'POST',
      },
      buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
    ],
    [
      'a form content type',
      OPERATION_PATH,
      {
        body: 'email=jsmith%40example.com',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
        },
        method: 'POST',
      },
      buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
    ],
    [
      'a query string',
      `${OPERATION_PATH}?roles=admin`,
      {
        body: JSON.stringify(JSON_BODY),
        headers: {
          'content-type': 'application/json',
        },
        method: 'POST',
      },
      buildProblem('invalid-request', 400, 'Bad Request'),
    ],
    [
      'malformed JSON',
      OPERATION_PATH,
      {
        body: '{"email":',
        headers: {
          'content-type': 'application/json',
        },
        method: 'POST',
      },
      buildProblem('invalid-request', 400, 'Bad Request'),
    ],
  ])(
    'having a request with %s',
    (
      _: string,
      pathFixture: string,
      requestInitFixture: RequestInit,
      problem: Problem,
    ) => {
      describe('when called', () => {
        let result: ShapeResponse;

        beforeAll(async () => {
          result = await readShapeResponse(
            await app.request(pathFixture, requestInitFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call next()', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer the problem', () => {
          const expected: ShapeResponse = {
            body: problem,
            status: problem.status,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a request with a JSON body', () => {
    describe('when called', () => {
      let result: ShapeResponse;

      beforeAll(async () => {
        result = await readShapeResponse(
          await app.request(OPERATION_PATH, {
            body: JSON.stringify(JSON_BODY),
            headers: {
              'content-type': 'application/json; charset=utf-8',
            },
            method: 'POST',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call next() with a readable body', () => {
        expect(routeHandlerMock).toHaveBeenCalledExactlyOnceWith(JSON_BODY);
      });

      it('should answer the route response', () => {
        const expected: ShapeResponse = {
          body: {
            received: JSON_BODY,
          },
          status: 200,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a request with a body that fails to be read', () => {
    let streamErrorFixture: Error;

    beforeAll(() => {
      streamErrorFixture = new Error('stream failed');
    });

    describe('when called', () => {
      let result: ShapeResponse;

      beforeAll(async () => {
        const body: ReadableStream<Uint8Array> = new ReadableStream<Uint8Array>(
          {
            start: (
              controller: ReadableStreamDefaultController<Uint8Array>,
            ) => {
              controller.error(streamErrorFixture);
            },
          },
        );

        result = await readShapeResponse(
          await app.request(
            new Request(`http://localhost${OPERATION_PATH}`, {
              body,
              duplex: 'half',
              headers: {
                'content-type': 'application/json',
              },
              method: 'POST',
            }),
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call next()', () => {
        expect(routeHandlerMock).not.toHaveBeenCalled();
      });

      it('should throw the read error', () => {
        expect(onErrorMock).toHaveBeenCalledExactlyOnceWith(streamErrorFixture);
      });

      it('should answer the error response', () => {
        const expected: ShapeResponse = {
          body: {
            failed: true,
          },
          status: 500,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
