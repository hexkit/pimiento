import { type ProblemCode } from '@pimiento/backend-http';

export type HttpApiFailureCode = ProblemCode | 'unreachable';

export interface HttpApiSuccess<TValue> {
  isSuccess: true;
  value: TValue;
}

export interface HttpApiFailure {
  code: HttpApiFailureCode;
  isSuccess: false;
}

export type HttpApiResult<TValue> = HttpApiSuccess<TValue> | HttpApiFailure;
