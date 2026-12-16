function buildResourceKey(kind: PropertyKey, alias: string): string {
  return `${String(kind)} ${alias}`;
}

export class ScenarioResources<TResourceMap extends object> {
  readonly #resources: Map<string, TResourceMap[keyof TResourceMap]> =
    new Map();

  public find<TKind extends keyof TResourceMap>(
    kind: TKind,
    alias: string,
  ): TResourceMap[TKind] | undefined {
    return this.#resources.get(buildResourceKey(kind, alias)) as
      | TResourceMap[TKind]
      | undefined;
  }

  public list<TKind extends keyof TResourceMap>(
    kind: TKind,
  ): TResourceMap[TKind][] {
    const keyPrefix: string = buildResourceKey(kind, '');

    return [...this.#resources]
      .filter(([key]: [string, TResourceMap[keyof TResourceMap]]): boolean =>
        key.startsWith(keyPrefix),
      )
      .map(
        ([, resource]: [
          string,
          TResourceMap[keyof TResourceMap],
        ]): TResourceMap[TKind] => resource as TResourceMap[TKind],
      );
  }

  public record<TKind extends keyof TResourceMap>(
    kind: TKind,
    alias: string,
    resource: TResourceMap[TKind],
  ): void {
    this.#resources.set(buildResourceKey(kind, alias), resource);
  }

  public require<TKind extends keyof TResourceMap>(
    kind: TKind,
    alias: string,
  ): TResourceMap[TKind] {
    const resource: TResourceMap[TKind] | undefined = this.find(kind, alias);

    if (resource === undefined) {
      throw new Error(`No ${String(kind)} was recorded for "${alias}"`);
    }

    return resource;
  }

  public toJSON(): Record<string, TResourceMap[keyof TResourceMap]> {
    return Object.fromEntries(this.#resources);
  }
}
