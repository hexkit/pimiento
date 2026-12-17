import { type HttpOperation } from './HttpOperation.js';

export interface HttpRequest {
  accessToken?: string;
  body?: unknown;
  operation: HttpOperation;
  query?: Readonly<Record<string, string>>;
}
