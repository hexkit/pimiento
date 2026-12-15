import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/headers'), () => ({
  headers: vitest.fn(),
}));

import { headers } from 'next/headers';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { type HttpApiForwarding } from '../models/HttpApiForwarding.ts';
import { ShopperAddressUnknownError } from '../models/ShopperAddressUnknownError.ts';
import { buildHttpApiForwardingHeaders } from './buildHttpApiForwardingHeaders.ts';

const HTTP_API_FORWARDING: HttpApiForwarding = WebEnvironmentFixtures
  .withHttpApiForwarding.httpApiForwarding as HttpApiForwarding;

function mockForwardedFor(forwardedFor: string): void {
  (headers as Mock<typeof headers>).mockResolvedValueOnce(
    new Headers({ 'X-Forwarded-For': forwardedFor }),
  );
}

describe(buildHttpApiForwardingHeaders, () => {
  describe('having no HTTP API forwarding', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await buildHttpApiForwardingHeaders(undefined);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call headers()', () => {
        expect(headers).not.toHaveBeenCalled();
      });

      it('should return no headers', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('having HTTP API forwarding', () => {
    describe('when called, and X-Forwarded-For names the shopper', () => {
      let result: unknown;

      beforeAll(async () => {
        mockForwardedFor('198.51.100.9, 203.0.113.7');

        result = await buildHttpApiForwardingHeaders(HTTP_API_FORWARDING);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the shopper address and the forwarding secret', () => {
        expect(result).toStrictEqual({
          'Pimiento-Client-Address': '203.0.113.7',
          'Pimiento-Forwarding-Secret': HTTP_API_FORWARDING.secret,
        });
      });
    });

    describe('when called, and X-Forwarded-For has no IP address', () => {
      let result: unknown;

      beforeAll(async () => {
        mockForwardedFor('unknown');

        try {
          await buildHttpApiForwardingHeaders(HTTP_API_FORWARDING);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a ShopperAddressUnknownError', () => {
        expect(result).toStrictEqual(new ShopperAddressUnknownError());
      });
    });
  });
});
