import { type Mock, vitest } from 'vitest';

type UnaryCallback = (error: Error | null, response: unknown) => void;

type UnaryMethod = (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object;

export class GrpcUnaryMethodFixtures {
  public static withResponses(...responses: unknown[]): Mock<UnaryMethod> {
    const pendingResponses: unknown[] = [...responses];

    return vitest.fn(
      (
        _request: unknown,
        _metadata: unknown,
        _options: unknown,
        callback: UnaryCallback,
      ): object => {
        callback(null, pendingResponses.shift());

        return {};
      },
    );
  }
}
