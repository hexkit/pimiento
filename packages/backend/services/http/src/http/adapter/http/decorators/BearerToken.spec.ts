import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { Controller, Get } from '@inversifyjs/http-core';
import { InversifyHonoHttpAdapter } from '@inversifyjs/http-hono';
import { type Hono } from 'hono';
import { Container } from 'inversify';

import { BearerToken } from './BearerToken.js';

const PROBE_PATH: string = '/probe';

interface BearerTokenProbe {
  token: string;
}

@Controller(PROBE_PATH)
class BearerTokenProbeController {
  @Get()
  public probe(@BearerToken() token: string): BearerTokenProbe {
    return {
      token,
    };
  }
}

describe(BearerToken, () => {
  let app: Hono;
  let container: Container;

  beforeAll(async () => {
    container = new Container();

    container.bind(BearerTokenProbeController).toSelf().inSingletonScope();

    app = await new InversifyHonoHttpAdapter(container, {
      logger: false,
    }).build();
  });

  afterAll(async () => {
    await container.unbindAllAsync();
  });

  describe.each<[string, Record<string, string>, string]>([
    ['a bearer authorization header', { Authorization: 'Bearer x' }, 'x'],
    ['no authorization header', {}, ''],
  ])(
    'having %s',
    (_: string, headersFixture: Record<string, string>, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await (
            await app.request(PROBE_PATH, {
              headers: headersFixture,
            })
          ).json();
        });

        it('should inject the token into the parameter', () => {
          const expectedProbe: BearerTokenProbe = {
            token: expected,
          };

          expect(result).toStrictEqual(expectedProbe);
        });
      });
    },
  );
});
