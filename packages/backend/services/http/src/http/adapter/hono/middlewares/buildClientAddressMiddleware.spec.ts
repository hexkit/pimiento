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
const PREVIOUS_FORWARDING_SECRET: string =
  'storefront-forwarding-secret-0123456789';
const CURRENT_FORWARDING_SECRET: string =
  'storefront-forwarding-secret-abcdefghij';
const FORWARDING_SECRETS: readonly string[] = [
  PREVIOUS_FORWARDING_SECRET,
  CURRENT_FORWARDING_SECRET,
];
const SHOPPER_ADDRESS: string = '203.0.113.7';

interface ClientAddressResponse {
  body: unknown;
  status: number;
}

interface SocketFixture {
  remoteAddress?: string;
}

function buildApp(
  trustProxyHops: number,
  forwardingSecrets: readonly string[],
  onErrorMock: Mock<(error: Error) => void>,
): Hono {
  const app: Hono = new Hono();

  app.post(
    OPERATION_PATH,
    buildClientAddressMiddleware(trustProxyHops, forwardingSecrets),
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
  headers: Readonly<Record<string, string>> = {},
): Promise<ClientAddressResponse> {
  const response: Response = await app.request(
    OPERATION_PATH,
    {
      headers: {
        'x-forwarded-for': FORWARDED_FOR,
        ...headers,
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
          result = await handle(
            buildApp(trustProxyHopsFixture, [], onErrorMock),
            {
              remoteAddress: CONNECTION_ADDRESS,
            },
          );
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
        result = await handle(buildApp(1, [], onErrorMock), {});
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

  describe('having two forwarding secrets', () => {
    describe.each<[string, string, string]>([
      [
        'an IPv4 address with the current secret',
        SHOPPER_ADDRESS,
        CURRENT_FORWARDING_SECRET,
      ],
      [
        'an IPv6 address with the previous secret',
        '2001:db8::7',
        PREVIOUS_FORWARDING_SECRET,
      ],
    ])(
      'when called, and the request forwards %s',
      (
        _: string,
        clientAddressFixture: string,
        forwardingSecretFixture: string,
      ) => {
        let result: ClientAddressResponse;

        beforeAll(async () => {
          result = await handle(
            buildApp(1, FORWARDING_SECRETS, onErrorMock),
            { remoteAddress: CONNECTION_ADDRESS },
            {
              'pimiento-client-address': clientAddressFixture,
              'pimiento-forwarding-secret': forwardingSecretFixture,
            },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should set the forwarded client address and call next()', () => {
          const expectedResponse: ClientAddressResponse = {
            body: {
              clientAddress: clientAddressFixture,
            },
            status: 200,
          };

          expect(result).toStrictEqual(expectedResponse);
        });
      },
    );

    describe.each<[string, Record<string, string>]>([
      ['without the secret', { 'pimiento-client-address': SHOPPER_ADDRESS }],
      [
        'with another secret',
        {
          'pimiento-client-address': SHOPPER_ADDRESS,
          'pimiento-forwarding-secret': `${CURRENT_FORWARDING_SECRET}-other`,
        },
      ],
      [
        'with the secret and a value that is not an IP address',
        {
          'pimiento-client-address': 'shopper.example.com',
          'pimiento-forwarding-secret': CURRENT_FORWARDING_SECRET,
        },
      ],
    ])(
      'when called, and the request forwards a client address %s',
      (_: string, headersFixture: Record<string, string>) => {
        let result: ClientAddressResponse;

        beforeAll(async () => {
          result = await handle(
            buildApp(1, FORWARDING_SECRETS, onErrorMock),
            { remoteAddress: CONNECTION_ADDRESS },
            headersFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer an invalid-request problem without calling next()', () => {
          expect(result).toStrictEqual({
            body: {
              code: 'invalid-request',
              status: 400,
              title: 'Bad Request',
              type: 'about:blank',
            },
            status: 400,
          });
        });
      },
    );
  });

  describe('having no forwarding secrets', () => {
    describe('when called, and the request forwards a client address with a secret', () => {
      let result: ClientAddressResponse;

      beforeAll(async () => {
        result = await handle(
          buildApp(0, [], onErrorMock),
          { remoteAddress: CONNECTION_ADDRESS },
          {
            'pimiento-client-address': SHOPPER_ADDRESS,
            'pimiento-forwarding-secret': CURRENT_FORWARDING_SECRET,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer an invalid-request problem without calling next()', () => {
        expect(result.status).toBe(400);
      });
    });
  });
});
