import { describe, it, expect } from 'vitest';
import { displayUrl, formatCedula, isValidEmail, isValidUrl, slug } from '../../src/utils/format';

describe('format', () => {
  it('formatea la cédula sin duplicar el prefijo', () => {
    expect(formatCedula('123')).toBe('C.I. 123');
    expect(formatCedula('C.I. 123')).toBe('C.I. 123');
    expect(formatCedula('')).toBe('');
  });

  it('valida correo y URL', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidUrl('linkedin.com/in/x')).toBe(true);
    expect(isValidUrl('no url')).toBe(false);
  });

  it('limpia URL y genera slugs', () => {
    expect(displayUrl('https://site.dev/')).toBe('site.dev');
    expect(slug('Bily Álvarez Núñez')).toBe('bily-alvarez-nunez');
  });
});

import { maskDocument, maskPhone, maskYear } from '../../src/utils/masks';

describe('masks', () => {
  it('teléfono internacional y local', () => {
    expect(maskPhone('+18095550123')).toBe('+1 809 555 0123');
    expect(maskPhone('+34612345678')).toBe('+34 612 345 678');
    expect(maskPhone('8095550123')).toBe('809 555 0123');
    expect(maskPhone('5550123')).toBe('555 0123');
  });

  it('documento según longitud y tipo', () => {
    expect(maskDocument('00112345678')).toBe('001-1234567-8');
    expect(maskDocument('18456789')).toBe('18.456.789');
    expect(maskDocument('ab-123 456')).toBe('AB123456');
  });

  it('año de 4 dígitos', () => {
    expect(maskYear('20a245')).toBe('2024');
  });
});
