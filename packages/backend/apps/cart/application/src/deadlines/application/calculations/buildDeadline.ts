/** Ends before the 5 seconds that the callers of the cart service wait. */
const HANDLER_TIMEOUT_MILLISECONDS: number = 4000;

/** When a handler stops waiting for other services. */
export function buildDeadline(): Date {
  return new Date(Date.now() + HANDLER_TIMEOUT_MILLISECONDS);
}
