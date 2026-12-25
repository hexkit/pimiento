const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ShippingProfileEntityRefService {
  public normalizeId(id: string): string | undefined {
    return UUID_PATTERN.test(id) ? id.toLowerCase() : undefined;
  }

  public normalizeIds(ids: readonly string[]): string[] {
    const normalizedIds: Set<string> = new Set<string>();

    for (const id of ids) {
      const normalizedId: string | undefined = this.normalizeId(id);

      if (normalizedId !== undefined) {
        normalizedIds.add(normalizedId);
      }
    }

    return [...normalizedIds];
  }
}
