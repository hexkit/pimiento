import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type HttpApiForwarding } from '../../http/models/HttpApiForwarding.js';
import { buildScenarioHttpApiForwarding } from './buildScenarioHttpApiForwarding.js';

const { buildScenarioClientAddressMock } = vitest.hoisted(() => ({
  buildScenarioClientAddressMock: vitest.fn(),
}));

vitest.mock(import('./buildScenarioClientAddress.js'), () => ({
  buildScenarioClientAddress: buildScenarioClientAddressMock,
}));

describe(buildScenarioHttpApiForwarding, () => {
  describe('having a forwarding secret', () => {
    let forwardingSecretFixture: string;

    beforeAll(() => {
      forwardingSecretFixture = 'e2e-forwarding-secret-with-32-characters';
    });

    describe('when called', () => {
      let clientAddressFixture: string;
      let result: unknown;

      beforeAll(() => {
        clientAddressFixture = '198.18.0.1';

        buildScenarioClientAddressMock.mockReturnValueOnce(
          clientAddressFixture,
        );

        result = buildScenarioHttpApiForwarding(forwardingSecretFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call buildScenarioClientAddress()', () => {
        expect(
          buildScenarioClientAddressMock,
        ).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return a HttpApiForwarding', () => {
        const expected: HttpApiForwarding = {
          clientAddress: clientAddressFixture,
          secret: forwardingSecretFixture,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having no forwarding secret', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildScenarioHttpApiForwarding(undefined);
      });

      it('should not call buildScenarioClientAddress()', () => {
        expect(buildScenarioClientAddressMock).not.toHaveBeenCalled();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
