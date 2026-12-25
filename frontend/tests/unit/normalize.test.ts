import { describe, it, expect } from 'vitest';
import { normalizeData, normalizeSettings } from '../../src/utils/normalize';

describe('normalizeData', () => {
  it('migra datos antiguos sin id', () => {
    const d = normalizeData({
      datosPersonales: { nombre: 'Ana' },
      experiencia: [{ empresa: 'X', cargo: 'Y', funciones: [{ texto: 'a' }] }],
      idiomas: [{ nombre: 'Inglés', nivel: 'B2' }],
    });
    expect(d.datosPersonales.nombre).toBe('Ana');
    expect(d.datosPersonales.correo).toBe('');
    expect(d.experiencia[0].id).toBeTruthy();
    expect(d.experiencia[0].funciones[0].id).toBeTruthy();
    expect(d.idiomas[0].id).toBeTruthy();
    expect(d.formacion).toEqual([]);
  });

  it('tolera entradas inválidas', () => {
    expect(normalizeData(null).competencias).toEqual([]);
    expect(normalizeData({ competencias: 'x' }).competencias).toEqual([]);
  });
});

describe('normalizeSettings', () => {
  it('aplica valores por defecto', () => {
    const s = normalizeSettings({ plantilla: 'otra', idioma: 'en' });
    expect(s.plantilla).toBe('moderno');
    expect(s.idioma).toBe('en');
    expect(s.tema).toBe('system');
    expect(s.paleta).not.toBeNull();
  });
});
