import { describe, it, expect } from 'vitest';
import { normalizeData, normalizeSettings } from '../../src/utils/normalize';

describe('normalizeData', () => {
  it('migrates old data without ids', () => {
    const d = normalizeData({
      personal: { name: 'Name 1' },
      experience: [{ company: 'X', position: 'Y', duties: [{ text: 'a' }] }],
      languages: [{ name: 'Language 1', level: 'B2' }],
    });
    expect(d.personal.name).toBe('Name 1');
    expect(d.personal.email).toBe('');
    expect(d.experience[0].id).toBeTruthy();
    expect(d.experience[0].duties[0].id).toBeTruthy();
    expect(d.languages[0].id).toBeTruthy();
    expect(d.education).toEqual([]);
  });

  it('migrates legacy Spanish keys', () => {
    const d = normalizeData({
      datosPersonales: { nombre: 'Name 1', correo: 'a@b.co' },
      perfil: { titulo: 'Profession', resumen: 'Summary' },
      experiencia: [{ empresa: 'Company 1', cargo: 'Job 1', funciones: [{ texto: 'Duty' }] }],
      formacion: [{ institucion: 'Institution', anioInicio: '0000', enCurso: true }],
    });
    expect(d.personal.name).toBe('Name 1');
    expect(d.personal.email).toBe('a@b.co');
    expect(d.profile.summary).toBe('Summary');
    expect(d.experience[0].position).toBe('Job 1');
    expect(d.experience[0].duties[0].text).toBe('Duty');
    expect(d.education[0].inProgress).toBe(true);
  });

  it('tolerates invalid input', () => {
    expect(normalizeData(null).competencies).toEqual([]);
    expect(normalizeData({ competencies: 'x' }).competencies).toEqual([]);
  });
});

describe('normalizeSettings', () => {
  it('applies defaults', () => {
    const s = normalizeSettings({ template: 'unknown', lang: 'en' });
    expect(s.template).toBe('modern');
    expect(s.lang).toBe('en');
    expect(s.theme).toBe('system');
    expect(s.palette).not.toBeNull();
  });

  it('migrates legacy template and palette ids', () => {
    const s = normalizeSettings({ plantilla: 'clasico', tipografia: 'serif', idioma: 'en', paleta: { id: 'vino-oro', name: 'Vino & Oro', colors: {} } });
    expect(s.template).toBe('classic');
    expect(s.font).toBe('serif');
    expect(s.lang).toBe('en');
    expect(s.palette?.id).toBe('wine-gold');
    expect(s.palette?.name).toBe('Wine & Gold');
  });
});
