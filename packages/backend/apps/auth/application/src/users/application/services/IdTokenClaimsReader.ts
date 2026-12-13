import 'reflect-metadata';

import { injectable } from 'inversify';

import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';

const JWT_SEGMENTS: number = 3;
const PAYLOAD_SEGMENT_INDEX: number = 1;

/**
 * Reads `iss` and `sub` from an ID token without checking its signature.
 *
 * Use it only on a token a command handler has just verified.
 */
@injectable()
export class IdTokenClaimsReader {
  public readIssuerAndSubject(idToken: string): OAuthIssuerSubject {
    const segments: string[] = idToken.split('.');
    const payloadSegment: string | undefined = segments[PAYLOAD_SEGMENT_INDEX];

    if (segments.length !== JWT_SEGMENTS || payloadSegment === undefined) {
      throw new AuthenticationFailedError();
    }

    const payload: unknown = this.#parsePayload(payloadSegment);

    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      throw new AuthenticationFailedError();
    }

    const { iss, sub }: { iss?: unknown; sub?: unknown } = payload as {
      iss?: unknown;
      sub?: unknown;
    };

    if (typeof iss !== 'string' || typeof sub !== 'string') {
      throw new AuthenticationFailedError();
    }

    return {
      issuer: iss,
      subject: sub,
    };
  }

  #parsePayload(payloadSegment: string): unknown {
    try {
      return JSON.parse(
        Buffer.from(payloadSegment, 'base64url').toString('utf8'),
      );
    } catch (error: unknown) {
      throw new AuthenticationFailedError(error);
    }
  }
}
