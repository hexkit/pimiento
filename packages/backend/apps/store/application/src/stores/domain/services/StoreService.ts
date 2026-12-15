const CONTROL_OR_LONE_SURROGATE_PATTERN: RegExp = /[\p{Cc}\p{Cs}]/u;
const EDGE_WHITE_SPACE_PATTERN: RegExp = /^\p{White_Space}|\p{White_Space}$/u;
const MAXIMUM_NAME_CODE_POINTS: number = 128;
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class StoreService {
  public isValidName(name: string): boolean {
    const codePointCount: number = Array.from(name).length;

    return (
      codePointCount >= 1 &&
      codePointCount <= MAXIMUM_NAME_CODE_POINTS &&
      !CONTROL_OR_LONE_SURROGATE_PATTERN.test(name) &&
      !EDGE_WHITE_SPACE_PATTERN.test(name)
    );
  }

  public normalizeId(id: string): string | undefined {
    return UUID_PATTERN.test(id) ? id.toLowerCase() : undefined;
  }
}
