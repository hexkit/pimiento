const HANDLE_PATTERN: RegExp = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAXIMUM_HANDLE_LENGTH: number = 255;

export function isValidHandle(handle: string): boolean {
  return handle.length <= MAXIMUM_HANDLE_LENGTH && HANDLE_PATTERN.test(handle);
}
