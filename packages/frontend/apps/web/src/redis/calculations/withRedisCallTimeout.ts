const REDIS_CALL_TIMEOUT_MS: number = 250;

export async function withRedisCallTimeout<T>(promise: Promise<T>): Promise<T> {
  let timeout: NodeJS.Timeout | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<never>(
        (_resolve: (value: never) => void, reject: (reason: Error) => void) => {
          timeout = setTimeout(() => {
            reject(new Error('Redis call timed out'));
          }, REDIS_CALL_TIMEOUT_MS);
        },
      ),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}
