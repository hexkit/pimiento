import { type ProblemCode } from '@pimiento/backend-http';

const isProblemErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-http-service/isProblemError',
);

export class ProblemError extends Error {
  public readonly [isProblemErrorSymbol]: true;
  public readonly code: ProblemCode;

  constructor(code: ProblemCode) {
    super(`The request failed with the problem ${code}`);
    this[isProblemErrorSymbol] = true;
    this.name = 'ProblemError';
    this.code = code;
  }

  public static is(value: unknown): value is ProblemError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isProblemErrorSymbol in value &&
      value[isProblemErrorSymbol] === true
    );
  }
}
