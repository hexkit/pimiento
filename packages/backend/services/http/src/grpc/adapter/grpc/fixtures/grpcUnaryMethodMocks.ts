import {
  type CallOptions,
  type ClientUnaryCall,
  type Metadata,
  type ServiceError,
} from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

export function answerGrpcUnaryWith<TRequest, TResponse>(
  response: TResponse,
): GrpcUnaryMethod<TRequest, TResponse> {
  return (
    _request: TRequest,
    _metadata: Metadata,
    _options: Partial<CallOptions>,
    callback: (error: ServiceError | null, response: TResponse) => void,
  ): ClientUnaryCall => {
    callback(null, response);

    return Symbol() as unknown as ClientUnaryCall;
  };
}

export function failGrpcUnaryWith<TRequest, TResponse>(
  error: ServiceError,
): GrpcUnaryMethod<TRequest, TResponse> {
  return (
    _request: TRequest,
    _metadata: Metadata,
    _options: Partial<CallOptions>,
    callback: (error: ServiceError | null, response: TResponse) => void,
  ): ClientUnaryCall => {
    callback(error, undefined as unknown as TResponse);

    return Symbol() as unknown as ClientUnaryCall;
  };
}
