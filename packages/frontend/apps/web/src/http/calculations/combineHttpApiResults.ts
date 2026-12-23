import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../models/HttpApiResult.ts';

type HttpApiResults<TValues extends readonly unknown[]> = {
  readonly [TIndex in keyof TValues]: HttpApiResult<TValues[TIndex]>;
};

function isHttpApiFailure(
  result: HttpApiResult<unknown>,
): result is HttpApiFailure {
  return !result.isSuccess;
}

export function combineHttpApiResults<TValues extends readonly unknown[]>(
  results: HttpApiResults<TValues>,
): HttpApiResult<TValues> {
  const failure: HttpApiFailure | undefined = (
    results as readonly HttpApiResult<unknown>[]
  ).find(isHttpApiFailure);

  if (failure !== undefined) {
    return failure;
  }

  return {
    isSuccess: true,
    value: (results as readonly HttpApiResult<unknown>[]).map(
      (result: HttpApiResult<unknown>): unknown =>
        result.isSuccess ? result.value : undefined,
    ) as unknown as TValues,
  };
}
