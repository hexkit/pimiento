import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import {
  type CallOptions,
  type ClientUnaryCall,
  Metadata,
  type ServiceError,
  status,
} from '@grpc/grpc-js';

import { callGrpcUnary, type GrpcUnaryMethod } from './callGrpcUnary.js';

interface RequestFixture {
  id: string;
}

interface ResponseFixture {
  name: string;
}

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TIMEOUT_MILLISECONDS: number = 5000;

describe(callGrpcUnary, () => {
  let requestFixture: RequestFixture;

  beforeAll(() => {
    requestFixture = { id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' };

    vitest.useFakeTimers({ now: NOW_MILLISECONDS });
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('having a method that answers', () => {
    let responseFixture: ResponseFixture;
    let methodMock: Mock<GrpcUnaryMethod<RequestFixture, ResponseFixture>>;

    beforeAll(() => {
      responseFixture = { name: 'Acme Outlet North' };
      methodMock = vitest.fn(
        (
          _request: RequestFixture,
          _metadata: Metadata,
          _options: Partial<CallOptions>,
          callback: (
            error: ServiceError | null,
            response: ResponseFixture,
          ) => void,
        ): ClientUnaryCall => {
          callback(null, responseFixture);

          return Symbol() as unknown as ClientUnaryCall;
        },
      );
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await callGrpcUnary(
          methodMock,
          requestFixture,
          TIMEOUT_MILLISECONDS,
        );
      });

      it('should call the method with empty metadata and the deadline', () => {
        expect(methodMock).toHaveBeenCalledExactlyOnceWith(
          requestFixture,
          new Metadata(),
          { deadline: NOW_MILLISECONDS + TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the response', () => {
        expect(result).toBe(responseFixture);
      });
    });
  });

  describe('having a method that fails', () => {
    let errorFixture: ServiceError;
    let methodMock: Mock<GrpcUnaryMethod<RequestFixture, ResponseFixture>>;

    beforeAll(() => {
      errorFixture = Object.assign(new Error('5 NOT_FOUND: store not found'), {
        code: status.NOT_FOUND,
        details: 'store not found',
        metadata: new Metadata(),
      });
      methodMock = vitest.fn(
        (
          _request: RequestFixture,
          _metadata: Metadata,
          _options: Partial<CallOptions>,
          callback: (
            error: ServiceError | null,
            response: ResponseFixture,
          ) => void,
        ): ClientUnaryCall => {
          callback(errorFixture, undefined as unknown as ResponseFixture);

          return Symbol() as unknown as ClientUnaryCall;
        },
      );
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        try {
          await callGrpcUnary(methodMock, requestFixture, TIMEOUT_MILLISECONDS);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should reject with the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
