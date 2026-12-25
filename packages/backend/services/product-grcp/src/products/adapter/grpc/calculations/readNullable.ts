interface NullableMessage<TValue> {
  value?: TValue | undefined;
}

export function readNullable<TValue>(
  message: NullableMessage<TValue> | undefined,
): TValue | null | undefined {
  return message === undefined ? undefined : (message.value ?? null);
}
