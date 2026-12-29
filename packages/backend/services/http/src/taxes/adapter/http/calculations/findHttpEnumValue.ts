export function findHttpEnumValue<THttpValue extends string, TGrpcValue>(
  grpcValueByHttpValue: Readonly<Record<THttpValue, TGrpcValue>>,
  grpcValue: TGrpcValue,
): THttpValue {
  const httpValue: THttpValue | undefined = (
    Object.keys(grpcValueByHttpValue) as THttpValue[]
  ).find(
    (value: THttpValue): boolean => grpcValueByHttpValue[value] === grpcValue,
  );

  if (httpValue === undefined) {
    throw new Error(
      `The tax service answered with the unknown value ${String(grpcValue)}`,
    );
  }

  return httpValue;
}
