/** The same text for equal values, to compare them and to group by them. */
export function serializeValue(value: unknown): string {
  return JSON.stringify(value, (_key: string, property: unknown): unknown =>
    typeof property === 'bigint' ? property.toString() : property,
  );
}
