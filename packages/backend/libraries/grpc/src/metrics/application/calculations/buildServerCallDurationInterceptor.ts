import {
  type Deadline,
  type ServerInterceptingCallInterface,
  ServerInterceptingCall,
  type ServerInterceptor,
  type ServerListener,
  type ServerMethodDefinition,
  type StatusObject,
  status,
} from '@grpc/grpc-js';
import {
  type Attributes,
  type Histogram,
  type MeterProvider,
} from '@opentelemetry/api';
import {
  ATTR_ERROR_TYPE,
  ATTR_RPC_METHOD,
  ATTR_RPC_STATUS_CODE,
  ATTR_RPC_SYSTEM_NAME,
  METRIC_RPC_SERVER_CALL_DURATION,
  RPC_SYSTEM_NAME_VALUE_GRPC,
} from '@opentelemetry/semantic-conventions';

const INSTRUMENTATION_SCOPE_NAME: string = '@pimiento/backend-grpc';
const MILLISECONDS_PER_SECOND: number = 1000;
const METHOD_PATH_PREFIX: string = '/';

const CALL_DURATION_BUCKET_BOUNDARIES_SECONDS: number[] = [
  // oxlint-disable-next-line no-magic-numbers
  0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 7.5, 10,
];

type StatusCode = StatusObject['code'];

const SERVER_ERROR_STATUS_CODES: ReadonlySet<StatusCode> = new Set([
  status.DATA_LOSS,
  status.DEADLINE_EXCEEDED,
  status.INTERNAL,
  status.UNAVAILABLE,
  status.UNIMPLEMENTED,
  status.UNKNOWN,
]);

function hasDeadlineExpired(deadline: Deadline): boolean {
  return deadline.valueOf() <= Date.now();
}

function buildCallAttributes(methodPath: string, code: StatusCode): Attributes {
  const statusName: string = status[code];

  return {
    ...(SERVER_ERROR_STATUS_CODES.has(code)
      ? { [ATTR_ERROR_TYPE]: statusName }
      : {}),
    [ATTR_RPC_METHOD]: methodPath.replace(METHOD_PATH_PREFIX, ''),
    [ATTR_RPC_STATUS_CODE]: statusName,
    [ATTR_RPC_SYSTEM_NAME]: RPC_SYSTEM_NAME_VALUE_GRPC,
  };
}

export function buildServerCallDurationInterceptor(
  meterProvider: MeterProvider,
): ServerInterceptor {
  const callDuration: Histogram = meterProvider
    .getMeter(INSTRUMENTATION_SCOPE_NAME)
    .createHistogram(METRIC_RPC_SERVER_CALL_DURATION, {
      advice: {
        explicitBucketBoundaries: CALL_DURATION_BUCKET_BOUNDARIES_SECONDS,
      },
      description: 'Duration of incoming gRPC calls.',
      unit: 's',
    });

  return (
    methodDefinition: ServerMethodDefinition<unknown, unknown>,
    call: ServerInterceptingCallInterface,
  ): ServerInterceptingCall => {
    const startTime: number = performance.now();
    let isRecorded: boolean = false;

    const recordCallDuration: (code: StatusCode) => void = (
      code: StatusCode,
    ): void => {
      if (isRecorded) {
        return;
      }

      isRecorded = true;

      callDuration.record(
        (performance.now() - startTime) / MILLISECONDS_PER_SECOND,
        buildCallAttributes(methodDefinition.path, code),
      );
    };

    return new ServerInterceptingCall(call, {
      sendStatus: (
        statusObject: Pick<StatusObject, 'code' | 'details'>,
        next: (statusObject: Pick<StatusObject, 'code' | 'details'>) => void,
      ): void => {
        recordCallDuration(statusObject.code);
        next(statusObject);
      },
      start: (next: (listener?: ServerListener) => void): void => {
        next({
          onCancel: (): void => {
            recordCallDuration(
              hasDeadlineExpired(call.getDeadline())
                ? status.DEADLINE_EXCEEDED
                : status.CANCELLED,
            );
          },
        });
      },
    });
  };
}
