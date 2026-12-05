export interface Builder<TOutput, TInput extends unknown[] = []> {
  build(...input: TInput): TOutput;
}
