import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export class CurrentUserUnavailableError extends Error {
  constructor(public readonly code: HttpApiFailureCode) {
    super(`The current user could not be read: ${code}`);
    this.name = 'CurrentUserUnavailableError';
  }
}
