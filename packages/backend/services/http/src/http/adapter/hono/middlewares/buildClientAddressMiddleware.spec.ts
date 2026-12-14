import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Context, Hono } from 'hono';

import { buildClientAddressMiddleware } from './buildClientAddressMiddleware.js';

const OPERATION_PATH: string = '/operation';
const CONNECTION_ADDRESS: string = '10.0.0.2';
const FORWARDED_FOR: string = '198.51.100.9, 198.51.100.1';

interface ClientAddressResponse {
  body: unknown;
  status: number;
}

interface SocketFixture {
  remoteAddress?: string;
}

function buildApp(
  trustProxyHops: number,
  onErrorMock: Mock<(error: Error) => void>,
): Hono {
  const app: Hono = new Hono();

  app.post(
    OPERATION_PATH,
    buildClientAddressMiddleware(trustProxyHops),
    (context: Context): Response =>
      context.json({
        clientAddress: context.get('clientAddress'),
      }),
  );
  app.onError((error: Error, context: Context): Response => {
    onErrorMock(error);

    return context.json({ failed: true }, 500);
  });

  return app;
}

async function handle(
  app: Hono,
  socket: SocketFixture,
): Promise<ClientAddressResponse> {
  const response: Response = await app.request(
    OPERATION_PATH,
    {
      headers: {
        'X-Forwarded-For': FORWARDED_FOR,
      },
      method: 'POST',
    },
    {
      incoming: {
        socket,
      },
    },
  );

  return {
    body: await response.json(),
    status: response.status,
  };
}

describe(buildClientAddressMiddleware, () => {
  let onErrorMock: Mock<(error: Error) => void>;

  beforeAll(() => {
    onErrorMock = vitest.fn();
  });

  describe.each<[string, number, string]>([
    ['no trusted proxy hops', 0, CONNECTION_ADDRESS],
    ['one trusted proxy hop', 1, '198.51.100.1'],
  ])(
    'having %s',
    (_: string, trustProxyHopsFixture: number, expected: string) => {
      describe('when called, and the request has a connection address', () => {
        let result: ClientAddressResponse;

        beforeAll(async () => {
          result = await handle(buildApp(trustProxyHopsFixture, onErrorMock), {
            remoteAddress: CONNECTION_ADDRESS,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should set the client address and call next()', () => {
          const expectedResponse: ClientAddressResponse = {
            body: {
              clientAddress: expected,
            },
            status: 200,
          };

          expect(result).toStrictEqual(expectedResponse);
        });
      });
    },
  );

  describe('having one trusted proxy hop', () => {
    describe('when called, and the request has no connection address', () => {
      let result: ClientAddressResponse;

      beforeAll(async () => {
        result = await handle(buildApp(1, onErrorMock), {});
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an Error', () => {
        expect(onErrorMock).toHaveBeenCalledExactlyOnceWith(
          new Error('The connection address is unknown'),
        );
      });

      it('should not call next()', () => {
        expect(result).toStrictEqual({
          body: {
            failed: true,
          },
          status: 500,
        });
      });
    });
  });
});
