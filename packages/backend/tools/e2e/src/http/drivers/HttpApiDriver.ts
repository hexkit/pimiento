import { type HttpApiDriverOptions } from '../models/HttpApiDriverOptions.js';
import { type HttpRequest } from '../models/HttpRequest.js';
import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';

const ACCEPTED_MEDIA_TYPES: string =
  'application/json, application/problem+json';
const JSON_MEDIA_TYPE: string = 'application/json';
const OPEN_API_DOCUMENT_PATH: string = '/docs/spec';
const REQUEST_TIMEOUT_MS: number = 10_000;

export class HttpApiDriver {
  readonly #options: HttpApiDriverOptions;

  constructor(options: HttpApiDriverOptions) {
    this.#options = options;
  }

  public async isReachable(): Promise<boolean> {
    try {
      const response: Response = await fetch(
        new URL(OPEN_API_DOCUMENT_PATH, this.#options.httpApiUrl),
        { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
      );

      return response.ok;
    } catch {
      return false;
    }
  }

  public async send(request: HttpRequest): Promise<RecordedHttpResponse> {
    const response: Response = await fetch(
      this.#buildUrl(request),
      this.#buildRequestInit(request),
    );

    return {
      body: await this.#readBody(request, response),
      headers: Object.fromEntries(response.headers),
      operation: request.operation,
      status: response.status,
    };
  }

  #buildHeaders(request: HttpRequest): Headers {
    const headers: Headers = new Headers({
      accept: ACCEPTED_MEDIA_TYPES,
    });

    if (this.#options.forwarding !== undefined) {
      headers.set(
        'pimiento-client-address',
        this.#options.forwarding.clientAddress,
      );
      headers.set(
        'pimiento-forwarding-secret',
        this.#options.forwarding.secret,
      );
    }

    if (request.accessToken !== undefined) {
      headers.set('authorization', `Bearer ${request.accessToken}`);
    }

    if (request.body !== undefined) {
      headers.set('content-type', JSON_MEDIA_TYPE);
    }

    return headers;
  }

  #buildRequestInit(request: HttpRequest): RequestInit {
    const requestInit: RequestInit = {
      headers: this.#buildHeaders(request),
      method: request.operation.method,
      signal: AbortSignal.timeout(request.timeoutMs ?? REQUEST_TIMEOUT_MS),
    };

    if (request.body !== undefined) {
      requestInit.body = JSON.stringify(request.body);
    }

    return requestInit;
  }

  #buildPath(request: HttpRequest): string {
    let path: string = request.operation.path;

    for (const [name, value] of Object.entries(request.pathParameters ?? {})) {
      path = path.replace(`{${name}}`, encodeURIComponent(value));
    }

    return path;
  }

  #buildUrl(request: HttpRequest): URL {
    const url: URL = new URL(
      this.#buildPath(request),
      this.#options.httpApiUrl,
    );

    for (const [name, value] of Object.entries(request.query ?? {})) {
      for (const item of typeof value === 'string' ? [value] : value) {
        url.searchParams.append(name, item);
      }
    }

    return url;
  }

  async #readBody(request: HttpRequest, response: Response): Promise<unknown> {
    const text: string = await response.text();

    if (text === '') {
      return undefined;
    }

    try {
      return JSON.parse(text);
    } catch (error: unknown) {
      throw new Error(
        `Expected JSON from ${request.operation.method} ${request.operation.path} (${response.status.toString()}): ${text}`,
        { cause: error },
      );
    }
  }
}
