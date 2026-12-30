/** The smallest hall that fits the party, or the largest one if none does. Halls may be added or removed by staff, so nothing here names a hall. */
export function suggestHall<T extends { capacity: number }>(halls: T[], guests: number): T | undefined {
  if (!halls.length) return undefined;
  const bySize = [...halls].sort((a, b) => a.capacity - b.capacity);
  return bySize.find((h) => h.capacity >= guests) ?? bySize[bySize.length - 1];
}
