import { type HttpOperation } from './HttpOperation.js';

export interface HttpRequest {
  accessToken?: string;
  body?: unknown;
  operation: HttpOperation;
  pathParameters?: Readonly<Record<string, string>>;
  query?: Readonly<Record<string, string | readonly string[]>>;
  timeoutMs?: number;
}
