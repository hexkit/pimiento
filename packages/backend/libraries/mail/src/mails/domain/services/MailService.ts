const HEADER_TEXT_MAXIMUM_CODE_POINTS: number = 255;

const CONTROL_CHARACTER_PATTERN: RegExp = /\p{Cc}/u;
const LONE_SURROGATE_PATTERN: RegExp = /\p{Cs}/u;
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class MailService {
  public isValidBody(body: string): boolean {
    return body.length > 0 && !LONE_SURROGATE_PATTERN.test(body);
  }

  public isValidId(id: string): boolean {
    return UUID_PATTERN.test(id);
  }

  public isValidSenderName(name: string): boolean {
    return this.#isValidHeaderText(name);
  }

  public isValidSubject(subject: string): boolean {
    return this.#isValidHeaderText(subject);
  }

  #countCodePoints(value: string): number {
    return Array.from(value).length;
  }

  #isValidHeaderText(text: string): boolean {
    const codePoints: number = this.#countCodePoints(text);

    return (
      codePoints >= 1 &&
      codePoints <= HEADER_TEXT_MAXIMUM_CODE_POINTS &&
      !CONTROL_CHARACTER_PATTERN.test(text) &&
      !LONE_SURROGATE_PATTERN.test(text)
    );
  }
}
