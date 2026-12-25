let count = 0;

export function uid(prefix = 'i'): string {
  count += 1;
  const entropy = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${entropy}-${count}`;
}
