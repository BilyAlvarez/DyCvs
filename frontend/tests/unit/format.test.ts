import { describe, it, expect } from 'vitest';
import { displayUrl, formatIdNumber, isValidEmail, isValidUrl, slug } from '../../src/utils/format';

describe('format', () => {
  it('formats the ID number without repeating the prefix', () => {
    expect(formatIdNumber('123')).toBe('C.I. 123');
    expect(formatIdNumber('C.I. 123')).toBe('C.I. 123');
    expect(formatIdNumber('')).toBe('');
  });

  it('validates email and URL', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidUrl('linkedin.com/in/x')).toBe(true);
    expect(isValidUrl('no url')).toBe(false);
  });

  it('cleans URLs and builds slugs', () => {
    expect(displayUrl('https://site.dev/')).toBe('site.dev');
    expect(slug('Bily Álvarez Núñez')).toBe('bily-alvarez-nunez');
  });
});

import { maskDocument, maskPhone, maskYear } from '../../src/utils/masks';

describe('masks', () => {
  it('international and local phone', () => {
    expect(maskPhone('+18095550123')).toBe('+1 809 555 0123');
    expect(maskPhone('+34612345678')).toBe('+34 612 345 678');
    expect(maskPhone('8095550123')).toBe('809 555 0123');
    expect(maskPhone('5550123')).toBe('555 0123');
  });

  it('ID number by length and type', () => {
    expect(maskDocument('00112345678')).toBe('001-1234567-8');
    expect(maskDocument('18456789')).toBe('18.456.789');
    expect(maskDocument('ab-123 456')).toBe('AB123456');
  });

  it('4-digit year', () => {
    expect(maskYear('20a245')).toBe('2024');
  });
});
