import { describe, it, expect } from 'vitest';
import { contrastRatio, isReadable, ensureTextColor, swapColors } from '../../src/utils/contrast';

describe('contrastRatio', () => {
  it('black and white has the maximum ratio', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 0);
  });

  it('equal colors have ratio 1', () => {
    expect(contrastRatio('#333333', '#333333')).toBeCloseTo(1, 2);
  });
});

describe('isReadable', () => {
  it('light text on a dark background is readable', () => {
    expect(isReadable('#1F3B4D', '#ffffff').pass).toBe(true);
  });

  it('light text on a light background is not readable', () => {
    expect(isReadable('#ffffff', '#ffffff').pass).toBe(false);
  });
});

describe('ensureTextColor', () => {
  it('picks white on a dark background', () => {
    expect(ensureTextColor('#1F3B4D')).toBe('#ffffff');
  });

  it('picks dark on a light background', () => {
    expect(ensureTextColor('#f4f6f8')).not.toBe('#ffffff');
  });
});
describe('swapColors', () => {
  it('swaps primary and accent and keeps the text readable', () => {
    const c = swapColors({ primary: '#6D1A36', accent: '#D4AF37', sidebar: '#5A1428', textLight: '#FFFFFF', background: '#fff', text: '#111' });
    expect(c.primary).toBe('#D4AF37');
    expect(c.accent).toBe('#6D1A36');
    expect(isReadable(c.primary, c.textLight).pass).toBe(true);
    expect(c.sidebar).not.toBe(c.primary);
  });
});
