import { type Mock } from 'vitest';

export function readRequests(unaryMethodMock: Mock): unknown[] {
  return unaryMethodMock.mock.calls.map(
    ([request]: unknown[]): unknown => request,
  );
}
