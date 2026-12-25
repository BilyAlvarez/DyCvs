const group = (digits: string, sizes: number[]): string => {
  const parts: string[] = [];
  let i = 0;
  for (const size of sizes) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return parts.join(' ');
};

export function maskPhone(value: string): string {
  const international = value.trimStart().startsWith('+');
  const digits = value.replace(/\D/g, '').slice(0, 15);
  if (!digits) return international ? '+' : '';
  if (international) {
    const cc = digits.startsWith('1') || digits.startsWith('7') ? 1 : 2;
    return `+${digits.slice(0, cc)}${digits.length > cc ? ' ' : ''}${group(digits.slice(cc), [3, 3, 4])}`;
  }
  if (digits.length <= 7) return group(digits, [3, 4]);
  return group(digits, [3, 3, 4]);
}

export function maskDocument(value: string): string {
  const clean = value.replace(/[^0-9a-z]/gi, '').toUpperCase().slice(0, 20);
  if (!/^\d+$/.test(clean)) return clean;
  if (clean.length === 11) return `${clean.slice(0, 3)}-${clean.slice(3, 10)}-${clean.slice(10)}`;
  if (clean.length <= 9) return clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return clean;
}

export function maskYear(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4);
}

export function maskEmail(value: string): string {
  return value.replace(/\s/g, '').toLowerCase();
}

export function maskUrl(value: string): string {
  return value.replace(/\s/g, '');
}
