export class WebEnvironmentInvalidError extends Error {
  constructor(variableName: string, requirement: string) {
    super(`${variableName} must be ${requirement}`);
    this.name = 'WebEnvironmentInvalidError';
  }
}
