// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { DRAFTS_KEY, createDraft, draftTitle, loadDrafts, saveDrafts } from '../../src/utils/drafts';

describe('drafts', () => {
  beforeEach(() => localStorage.clear());

  it('crea un almacén nuevo con un borrador vacío', () => {
    const store = loadDrafts();
    expect(store.drafts.length).toBe(1);
    expect(store.currentId).toBe(store.drafts[0].id);
  });

  it('migra el formato anterior a un borrador', () => {
    localStorage.setItem('dynamiccvs_state', JSON.stringify({ data: { datosPersonales: { nombre: 'Ana' } }, settings: { plantilla: 'otra' } }));
    const store = loadDrafts();
    expect(store.drafts[0].data.datosPersonales.nombre).toBe('Ana');
    expect(store.drafts[0].settings.plantilla).toBe('moderno');
    expect(store.drafts[0].settings.modo).toBe('form');
  });

  it('guarda y recupera varios borradores', () => {
    const a = createDraft();
    const b = createDraft();
    b.data.datosPersonales.nombre = 'Luis';
    expect(saveDrafts({ version: 3, currentId: b.id, drafts: [a, b] })).toBe(true);
    expect(localStorage.getItem('dynamiccvs_state')).toBeNull();
    const store = loadDrafts();
    expect(store.drafts.length).toBe(2);
    expect(store.currentId).toBe(b.id);
    expect(draftTitle(store.drafts[1])).toBe('Luis');
  });

  it('tolera datos corruptos', () => {
    localStorage.setItem(DRAFTS_KEY, '{roto');
    expect(loadDrafts().drafts.length).toBe(1);
  });
});
