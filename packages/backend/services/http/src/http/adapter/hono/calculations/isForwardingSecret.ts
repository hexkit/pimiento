import { createHash, timingSafeEqual } from 'node:crypto';

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export function isForwardingSecret(
  forwardingSecret: string,
  candidate: string,
): boolean {
  return timingSafeEqual(digest(forwardingSecret), digest(candidate));
}
