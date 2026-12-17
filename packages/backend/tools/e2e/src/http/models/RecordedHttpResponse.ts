import { type HttpOperation } from './HttpOperation.js';

export interface RecordedHttpResponse {
  body: unknown;
  headers: Record<string, string>;
  operation: HttpOperation;
  status: number;
}
