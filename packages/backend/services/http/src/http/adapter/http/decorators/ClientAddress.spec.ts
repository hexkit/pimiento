import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { Controller, Get } from '@inversifyjs/http-core';
import { InversifyHonoHttpAdapter } from '@inversifyjs/http-hono';
import { type Context, Hono, type Next } from 'hono';
import { Container } from 'inversify';

import { ClientAddress } from './ClientAddress.js';

const CLIENT_ADDRESS: string = '198.51.100.1';
const PROBE_PATH: string = '/probe';

interface ClientAddressProbe {
  clientAddress: string;
}

@Controller(PROBE_PATH)
class ClientAddressProbeController {
  @Get()
  public probe(@ClientAddress() clientAddress: string): ClientAddressProbe {
    return {
      clientAddress,
    };
  }
}

describe(ClientAddress, () => {
  describe('having a context with a client address', () => {
    let app: Hono;
    let container: Container;

    beforeAll(async () => {
      const customApp: Hono = new Hono();

      customApp.use(async (context: Context, next: Next): Promise<void> => {
        context.set('clientAddress', CLIENT_ADDRESS);

        await next();
      });

      container = new Container();

      container.bind(ClientAddressProbeController).toSelf().inSingletonScope();

      app = await new InversifyHonoHttpAdapter(
        container,
        {
          logger: false,
        },
        customApp,
      ).build();
    });

    afterAll(async () => {
      await container.unbindAllAsync();
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await (await app.request(PROBE_PATH)).json();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should inject the client address into the parameter', () => {
        const expected: ClientAddressProbe = {
          clientAddress: CLIENT_ADDRESS,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
