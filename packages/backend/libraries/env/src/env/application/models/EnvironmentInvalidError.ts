const isEnvironmentInvalidErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-env/isEnvironmentInvalidError',
);

export class EnvironmentInvalidError extends Error {
  public readonly [isEnvironmentInvalidErrorSymbol]: true;

  constructor(message: string) {
    super(message);
    this[isEnvironmentInvalidErrorSymbol] = true;
    this.name = 'EnvironmentInvalidError';
  }

  public static is(value: unknown): value is EnvironmentInvalidError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isEnvironmentInvalidErrorSymbol in value &&
      value[isEnvironmentInvalidErrorSymbol] === true
    );
  }
}
