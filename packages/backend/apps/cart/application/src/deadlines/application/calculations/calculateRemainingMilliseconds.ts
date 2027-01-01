export function calculateRemainingMilliseconds(deadline: Date): number {
  return Math.max(0, deadline.getTime() - Date.now());
}
