import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type ServerInterceptingCall,
  type ServerInterceptingCallInterface,
  type ServerInterceptor,
  type ServerMethodDefinition,
  status,
  type StatusObject,
} from '@grpc/grpc-js';
import {
  type Histogram,
  type Meter,
  type MeterProvider,
} from '@opentelemetry/api';

import { buildServerCallDurationInterceptor } from './buildServerCallDurationInterceptor.js';

const METHOD_PATH_FIXTURE: string = '/pimiento.store.v1.StoreService/FindStore';
const START_TIME_MILLISECONDS: number = 1000;
const END_TIME_MILLISECONDS: number = 1250;
const EXPECTED_DURATION_SECONDS: number = 0.25;
const NOW_MILLISECONDS: number = 1_800_000_000_000;
const PAST_DEADLINE_MILLISECONDS: number = NOW_MILLISECONDS - 1;

type InterceptingServerListener = Parameters<
  ServerInterceptingCallInterface['start']
>[0];
type PartialStatus = Pick<StatusObject, 'code' | 'details'>;
type NextCall = Pick<
  ServerInterceptingCallInterface,
  'getDeadline' | 'sendStatus' | 'start'
>;

function buildInterceptingServerListenerMock(): Mocked<InterceptingServerListener> {
  return {
    onCancel: vitest.fn(),
    onReceiveHalfClose: vitest.fn(),
    onReceiveMessage: vitest.fn(),
    onReceiveMetadata: vitest.fn(),
  };
}

function buildNextCallMock(): Mocked<NextCall> {
  return {
    getDeadline: vitest.fn().mockReturnValue(Infinity),
    sendStatus: vitest.fn(),
    start: vitest.fn(),
  };
}

function interceptCall(
  interceptor: ServerInterceptor,
  nextCall: NextCall,
): ServerInterceptingCall {
  return interceptor(
    { path: METHOD_PATH_FIXTURE } as ServerMethodDefinition<unknown, unknown>,
    nextCall as ServerInterceptingCallInterface,
  );
}

function readStartedListener(
  nextCall: Mocked<Pick<ServerInterceptingCallInterface, 'start'>>,
): InterceptingServerListener {
  const listener: InterceptingServerListener | undefined =
    nextCall.start.mock.calls[0]?.[0];

  if (listener === undefined) {
    throw new Error('Expected the next call to be started');
  }

  return listener;
}

describe(buildServerCallDurationInterceptor, () => {
  let histogramMock: Mocked<Pick<Histogram, 'record'>>;
  let meterMock: Mocked<Pick<Meter, 'createHistogram'>>;
  let meterProviderMock: Mocked<MeterProvider>;

  beforeAll(() => {
    histogramMock = {
      record: vitest.fn(),
    };
    meterMock = {
      createHistogram: vitest
        .fn()
        .mockReturnValue(histogramMock) as Mocked<Meter>['createHistogram'],
    };
    meterProviderMock = {
      getMeter: vitest
        .fn()
        .mockReturnValue(meterMock) as Mocked<MeterProvider>['getMeter'],
    };
  });

  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildServerCallDurationInterceptor(meterProviderMock);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should get the meter of the gRPC library', () => {
      expect(meterProviderMock.getMeter).toHaveBeenCalledExactlyOnceWith(
        '@pimiento/backend-grpc',
      );
    });

    it('should create the RPC server call duration histogram', () => {
      expect(meterMock.createHistogram).toHaveBeenCalledExactlyOnceWith(
        'rpc.server.call.duration',
        {
          advice: {
            explicitBucketBoundaries: [
              0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5,
              7.5, 10,
            ],
          },
          description: 'Duration of incoming gRPC calls.',
          unit: 's',
        },
      );
    });

    it('should return a ServerInterceptor', () => {
      expect(result).toBeTypeOf('function');
    });
  });

  describe('having a call that ends with a status', () => {
    describe('when the interceptor is called, and the status is sent', () => {
      let nextCallMock: Mocked<NextCall>;
      let statusFixture: PartialStatus;

      beforeAll(() => {
        nextCallMock = buildNextCallMock();
        statusFixture = {
          code: status.NOT_FOUND,
          details: 'store not found',
        };

        vitest
          .spyOn(performance, 'now')
          .mockReturnValueOnce(START_TIME_MILLISECONDS)
          .mockReturnValueOnce(END_TIME_MILLISECONDS);

        const call: ServerInterceptingCall = interceptCall(
          buildServerCallDurationInterceptor(meterProviderMock),
          nextCallMock,
        );

        call.start(buildInterceptingServerListenerMock());
        call.sendStatus(statusFixture);
      });

      afterAll(() => {
        vitest.restoreAllMocks();
        vitest.clearAllMocks();
      });

      it('should forward the status', () => {
        expect(nextCallMock.sendStatus).toHaveBeenCalledExactlyOnceWith(
          statusFixture,
        );
      });

      it('should record the call duration with the method and the status name', () => {
        expect(histogramMock.record).toHaveBeenCalledExactlyOnceWith(
          EXPECTED_DURATION_SECONDS,
          {
            'rpc.method': 'pimiento.store.v1.StoreService/FindStore',
            'rpc.status_code': 'NOT_FOUND',
            'rpc.system.name': 'grpc',
          },
        );
      });
    });
  });

  describe('having a call that ends with a server error status', () => {
    describe('when the interceptor is called, and the status is sent', () => {
      beforeAll(() => {
        const nextCallMock: Mocked<NextCall> = buildNextCallMock();

        vitest
          .spyOn(performance, 'now')
          .mockReturnValueOnce(START_TIME_MILLISECONDS)
          .mockReturnValueOnce(END_TIME_MILLISECONDS);

        const call: ServerInterceptingCall = interceptCall(
          buildServerCallDurationInterceptor(meterProviderMock),
          nextCallMock,
        );

        call.start(buildInterceptingServerListenerMock());
        call.sendStatus({ code: status.INTERNAL, details: 'Internal error' });
      });

      afterAll(() => {
        vitest.restoreAllMocks();
        vitest.clearAllMocks();
      });

      it('should record the call duration with the status name as the error type', () => {
        expect(histogramMock.record).toHaveBeenCalledExactlyOnceWith(
          EXPECTED_DURATION_SECONDS,
          {
            'error.type': 'INTERNAL',
            'rpc.method': 'pimiento.store.v1.StoreService/FindStore',
            'rpc.status_code': 'INTERNAL',
            'rpc.system.name': 'grpc',
          },
        );
      });
    });
  });

  describe('having a call the client cancels', () => {
    describe('when the interceptor is called, and the call is cancelled', () => {
      let listenerMock: Mocked<InterceptingServerListener>;

      beforeAll(() => {
        const nextCallMock: Mocked<NextCall> = buildNextCallMock();

        listenerMock = buildInterceptingServerListenerMock();

        vitest
          .spyOn(performance, 'now')
          .mockReturnValueOnce(START_TIME_MILLISECONDS)
          .mockReturnValueOnce(END_TIME_MILLISECONDS);

        const call: ServerInterceptingCall = interceptCall(
          buildServerCallDurationInterceptor(meterProviderMock),
          nextCallMock,
        );

        call.start(listenerMock);
        readStartedListener(nextCallMock).onCancel();
      });

      afterAll(() => {
        vitest.restoreAllMocks();
        vitest.clearAllMocks();
      });

      it('should forward the cancellation', () => {
        expect(listenerMock.onCancel).toHaveBeenCalledExactlyOnceWith();
      });

      it('should record the call duration as cancelled', () => {
        expect(histogramMock.record).toHaveBeenCalledExactlyOnceWith(
          EXPECTED_DURATION_SECONDS,
          {
            'rpc.method': 'pimiento.store.v1.StoreService/FindStore',
            'rpc.status_code': 'CANCELLED',
            'rpc.system.name': 'grpc',
          },
        );
      });
    });
  });

  describe('having a call whose deadline expires', () => {
    describe('when the interceptor is called, and the call is cancelled', () => {
      beforeAll(() => {
        const nextCallMock: Mocked<NextCall> = buildNextCallMock();

        nextCallMock.getDeadline.mockReturnValue(PAST_DEADLINE_MILLISECONDS);

        vitest.spyOn(Date, 'now').mockReturnValue(NOW_MILLISECONDS);
        vitest
          .spyOn(performance, 'now')
          .mockReturnValueOnce(START_TIME_MILLISECONDS)
          .mockReturnValueOnce(END_TIME_MILLISECONDS);

        const call: ServerInterceptingCall = interceptCall(
          buildServerCallDurationInterceptor(meterProviderMock),
          nextCallMock,
        );

        call.start(buildInterceptingServerListenerMock());
        readStartedListener(nextCallMock).onCancel();
      });

      afterAll(() => {
        vitest.restoreAllMocks();
        vitest.clearAllMocks();
      });

      it('should record the call duration as deadline exceeded', () => {
        expect(histogramMock.record).toHaveBeenCalledExactlyOnceWith(
          EXPECTED_DURATION_SECONDS,
          {
            'error.type': 'DEADLINE_EXCEEDED',
            'rpc.method': 'pimiento.store.v1.StoreService/FindStore',
            'rpc.status_code': 'DEADLINE_EXCEEDED',
            'rpc.system.name': 'grpc',
          },
        );
      });
    });
  });

  describe('having a call cancelled after its status was sent', () => {
    describe('when the interceptor is called, the status is sent, and the call is cancelled', () => {
      beforeAll(() => {
        const nextCallMock: Mocked<NextCall> = buildNextCallMock();

        vitest
          .spyOn(performance, 'now')
          .mockReturnValueOnce(START_TIME_MILLISECONDS)
          .mockReturnValueOnce(END_TIME_MILLISECONDS);

        const call: ServerInterceptingCall = interceptCall(
          buildServerCallDurationInterceptor(meterProviderMock),
          nextCallMock,
        );

        call.start(buildInterceptingServerListenerMock());
        call.sendStatus({ code: status.OK, details: '' });
        readStartedListener(nextCallMock).onCancel();
      });

      afterAll(() => {
        vitest.restoreAllMocks();
        vitest.clearAllMocks();
      });

      it('should record the call duration once, with the sent status', () => {
        expect(histogramMock.record).toHaveBeenCalledExactlyOnceWith(
          EXPECTED_DURATION_SECONDS,
          {
            'rpc.method': 'pimiento.store.v1.StoreService/FindStore',
            'rpc.status_code': 'OK',
            'rpc.system.name': 'grpc',
          },
        );
      });
    });
  });
});
