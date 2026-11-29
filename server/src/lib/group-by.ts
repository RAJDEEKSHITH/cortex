/** Rows grouped by `key`, each mapped through `value`; groups and their items keep row order. */
export function groupBy<T, K, V>(
  rows: readonly T[],
  key: (row: T) => K,
  value: (row: T) => V
): Map<K, V[]> {
  const map = new Map<K, V[]>()
  for (const row of rows) {
    const list = map.get(key(row))
    if (list) list.push(value(row))
    else map.set(key(row), [value(row)])
  }
  return map
}
