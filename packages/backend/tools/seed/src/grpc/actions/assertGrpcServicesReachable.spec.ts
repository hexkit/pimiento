import { beforeAll, describe, expect, it, type Mock, vitest } from 'vitest';

import { type GrpcClients } from '../models/GrpcClients.js';
import { assertGrpcServicesReachable } from './assertGrpcServicesReachable.js';

type ReadyCallback = (error: Error | undefined) => void;

function buildWaitForReadyMock(error: Error | undefined): Mock {
  return vitest.fn((_deadline: number, callback: ReadyCallback): void => {
    callback(error);
  });
}

function buildGrpcClientsFixture(storeWaitForReadyMock: Mock): GrpcClients {
  return {
    currency: { waitForReady: buildWaitForReadyMock(undefined) },
    fulfillmentSet: { waitForReady: buildWaitForReadyMock(undefined) },
    product: { waitForReady: buildWaitForReadyMock(undefined) },
    store: { waitForReady: storeWaitForReadyMock },
    tax: { waitForReady: buildWaitForReadyMock(undefined) },
    user: { waitForReady: buildWaitForReadyMock(undefined) },
  } as unknown as GrpcClients;
}

describe(assertGrpcServicesReachable, () => {
  describe('when called, and every service answers', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await assertGrpcServicesReachable(
        buildGrpcClientsFixture(buildWaitForReadyMock(undefined)),
      );
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe('when called, and a service does not answer', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await assertGrpcServicesReachable(
          buildGrpcClientsFixture(buildWaitForReadyMock(new Error('deadline'))),
        );
      } catch (error: unknown) {
        result = error;
      }
    });

    it('should throw an Error naming the service', () => {
      expect(result).toStrictEqual(
        new Error('The store gRPC service does not answer', {
          cause: new Error('deadline'),
        }),
      );
    });
  });
});
