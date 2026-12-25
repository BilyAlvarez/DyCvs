function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function luminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const [rs, gs, bs] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(hexToRgb(a));
  const lb = luminance(hexToRgb(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function isReadable(background: string, text: string): { pass: boolean; ratio: number } {
  const ratio = contrastRatio(background, text);
  return { pass: ratio >= 4.5, ratio };
}

export function ensureTextColor(background: string, preferred: string[] = ['#ffffff', '#212121']): string {
  for (const c of preferred) {
    if (isReadable(background, c).pass) return c;
  }
  return preferred[preferred.length - 1];
}

export function darken(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - amount)))).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}

export function swapColors<T extends { primary: string; accent: string; sidebar: string; textLight: string }>(c: T): T {
  const primary = c.accent;
  return { ...c, primary, accent: c.primary, sidebar: darken(primary, 0.18), textLight: ensureTextColor(primary) };
}
