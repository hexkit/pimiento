import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export class StoreAdministrationUnavailableError extends Error {
  constructor(public readonly code: HttpApiFailureCode) {
    super(`The store administration could not be read: ${code}`);
    this.name = 'StoreAdministrationUnavailableError';
  }
}
