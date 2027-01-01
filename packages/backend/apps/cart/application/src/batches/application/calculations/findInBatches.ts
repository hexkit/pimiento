/** Few enough for one request not to take every connection of a database. */
const MAXIMUM_SIMULTANEOUS_BATCHES: number = 4;

function buildBatches<TKey>(
  keys: readonly TKey[],
  batchSize: number,
): TKey[][] {
  return Array.from(
    { length: Math.ceil(keys.length / batchSize) },
    (_: unknown, index: number): TKey[] =>
      keys.slice(index * batchSize, (index + 1) * batchSize),
  );
}

/**
 * Finds in batches, so no answer goes over what a client receives, and a few of
 * them at once, so many batches still end in time.
 */
export async function findInBatches<TKey, TItem>(
  keys: readonly TKey[],
  batchSize: number,
  findBatch: (keys: TKey[]) => Promise<readonly TItem[]>,
): Promise<TItem[]> {
  const batches: TKey[][] = buildBatches(keys, batchSize);
  const items: TItem[] = [];

  for (
    let start: number = 0;
    start < batches.length;
    start += MAXIMUM_SIMULTANEOUS_BATCHES
  ) {
    const foundBatches: (readonly TItem[])[] = await Promise.all(
      batches
        .slice(start, start + MAXIMUM_SIMULTANEOUS_BATCHES)
        .map(async (batch: TKey[]): Promise<readonly TItem[]> =>
          findBatch(batch),
        ),
    );

    items.push(...foundBatches.flat());
  }

  return items;
}
