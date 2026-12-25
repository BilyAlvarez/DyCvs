let contador = 0;

export function uid(prefix = 'i'): string {
  contador += 1;
  const azar = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${azar}-${contador}`;
}
