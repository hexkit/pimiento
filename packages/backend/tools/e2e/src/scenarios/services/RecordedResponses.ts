import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';

function buildResponseKey(operation: HttpOperation, alias: string): string {
  return `${operation.method} ${operation.path} ${alias}`;
}

export class RecordedResponses {
  readonly #responses: Map<string, RecordedHttpResponse> = new Map();

  public record(response: RecordedHttpResponse, alias: string): void {
    this.#responses.set(buildResponseKey(response.operation, alias), response);
  }

  public require(
    operation: HttpOperation,
    alias: string,
  ): RecordedHttpResponse {
    const response: RecordedHttpResponse | undefined = this.#responses.get(
      buildResponseKey(operation, alias),
    );

    if (response === undefined) {
      throw new Error(
        `No ${operation.method} ${operation.path} response was recorded for "${alias}"`,
      );
    }

    return response;
  }

  public toJSON(): Record<string, RecordedHttpResponse> {
    return Object.fromEntries(this.#responses);
  }
}
