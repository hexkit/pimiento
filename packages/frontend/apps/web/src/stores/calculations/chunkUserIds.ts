export function chunkUserIds(
  userIds: readonly string[],
  chunkSize: number,
): string[][] {
  const chunks: string[][] = [];

  for (let start: number = 0; start < userIds.length; start += chunkSize) {
    chunks.push(userIds.slice(start, start + chunkSize));
  }

  return chunks;
}
