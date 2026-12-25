export function indexIds<TEntity extends { id: string }>(
  entities: readonly TEntity[],
  readKey: (entity: TEntity) => string,
): Map<string, string> {
  return new Map(
    entities.map((entity: TEntity): [string, string] => [
      readKey(entity),
      entity.id,
    ]),
  );
}
