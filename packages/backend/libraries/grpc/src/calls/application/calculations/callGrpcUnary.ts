import {
  type CallOptions,
  type ClientUnaryCall,
  Metadata,
  type ServiceError,
} from '@grpc/grpc-js';

export type GrpcUnaryMethod<TRequest, TResponse> = (
  request: TRequest,
  metadata: Metadata,
  options: Partial<CallOptions>,
  callback: (error: ServiceError | null, response: TResponse) => void,
) => ClientUnaryCall;

export async function callGrpcUnary<TRequest, TResponse>(
  method: GrpcUnaryMethod<TRequest, TResponse>,
  request: TRequest,
  timeoutMilliseconds: number,
): Promise<TResponse> {
  const options: Partial<CallOptions> = {
    deadline: Date.now() + timeoutMilliseconds,
  };

  return new Promise<TResponse>(
    (
      resolve: (response: TResponse) => void,
      reject: (error: ServiceError) => void,
    ): void => {
      method(
        request,
        new Metadata(),
        options,
        (error: ServiceError | null, response: TResponse): void => {
          if (error === null) {
            resolve(response);
          } else {
            reject(error);
          }
        },
      );
    },
  );
}
